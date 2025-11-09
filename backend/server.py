from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Request
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# AI Chat instance
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    monthly_limit: float = 10000.0
    credits_earned: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    monthly_limit: Optional[float] = 10000.0

class UserLogin(BaseModel):
    email: str
    password: str

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    category: str
    merchant: str
    date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    payment_method: str
    location: Optional[str] = None
    notes: Optional[str] = None

class TransactionCreate(BaseModel):
    amount: float
    category: str
    merchant: str
    payment_method: str
    location: Optional[str] = None
    notes: Optional[str] = None

class BudgetLimit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    category: str
    limit: float
    period: str  # weekly, monthly

class BudgetLimitCreate(BaseModel):
    category: str
    limit: float
    period: str

class InsightRequest(BaseModel):
    period: str = "week"  # week, month, year

class ChatMessage(BaseModel):
    message: str

class DashboardStats(BaseModel):
    total_spent: float
    monthly_limit: float
    credits_earned: float
    transactions_count: int
    top_categories: List[dict]
    recent_transactions: List[Transaction]

# Routes
@api_router.get("/")
async def root():
    return {"message": "FINQUEST API is running"}

# Helper functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except:
        return None

async def get_current_user(request: Request):
    authorization = request.headers.get("Authorization")
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.replace("Bearer ", "")
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"email": payload["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

# Auth Routes
@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = pwd_context.hash(user_data.password)
    user = User(
        email=user_data.email,
        name=user_data.name,
        monthly_limit=user_data.monthly_limit
    )
    
    doc = user.model_dump()
    doc['password'] = hashed_password
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    token = create_access_token({"sub": user.email})
    return {"token": token, "user": user}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not pwd_context.verify(credentials.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_doc.pop('password')
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    token = create_access_token({"sub": user_doc['email']})
    return {"token": token, "user": User(**user_doc)}

@api_router.get("/auth/me")
async def get_me(authorization: str = None):
    user = await get_current_user(authorization)
    return user

# Transaction Routes
@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction_data: TransactionCreate, authorization: str = None):
    user = await get_current_user(authorization)
    
    transaction = Transaction(
        user_id=user.id,
        **transaction_data.model_dump()
    )
    
    doc = transaction.model_dump()
    doc['date'] = doc['date'].isoformat()
    await db.transactions.insert_one(doc)
    
    # Check if user spent less than limit and award credits
    month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    total_spent = 0
    async for t in db.transactions.find({"user_id": user.id}):
        if isinstance(t['date'], str):
            t_date = datetime.fromisoformat(t['date'])
        else:
            t_date = t['date']
        if t_date >= month_start:
            total_spent += t['amount']
    
    if total_spent <= user.monthly_limit:
        credits = (user.monthly_limit - total_spent) * 0.01
        await db.users.update_one(
            {"id": user.id},
            {"$set": {"credits_earned": credits}}
        )
    
    return transaction

@api_router.get("/transactions", response_model=List[Transaction])
async def get_transactions(authorization: str = None, limit: int = 50):
    user = await get_current_user(authorization)
    transactions = await db.transactions.find({"user_id": user.id}, {"_id": 0}).sort("date", -1).limit(limit).to_list(limit)
    
    for t in transactions:
        if isinstance(t['date'], str):
            t['date'] = datetime.fromisoformat(t['date'])
    
    return transactions

@api_router.delete("/transactions/{transaction_id}")
async def delete_transaction(transaction_id: str, authorization: str = None):
    user = await get_current_user(authorization)
    result = await db.transactions.delete_one({"id": transaction_id, "user_id": user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"message": "Transaction deleted"}

# Budget Routes
@api_router.post("/budgets", response_model=BudgetLimit)
async def create_budget(budget_data: BudgetLimitCreate, authorization: str = None):
    user = await get_current_user(authorization)
    
    budget = BudgetLimit(
        user_id=user.id,
        **budget_data.model_dump()
    )
    
    await db.budgets.insert_one(budget.model_dump())
    return budget

@api_router.get("/budgets", response_model=List[BudgetLimit])
async def get_budgets(authorization: str = None):
    user = await get_current_user(authorization)
    budgets = await db.budgets.find({"user_id": user.id}, {"_id": 0}).to_list(100)
    return budgets

@api_router.put("/budgets/monthly-limit")
async def update_monthly_limit(limit: float, authorization: str = None):
    user = await get_current_user(authorization)
    await db.users.update_one({"id": user.id}, {"$set": {"monthly_limit": limit}})
    return {"message": "Monthly limit updated", "limit": limit}

# Dashboard Stats
@api_router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(authorization: str = None):
    user = await get_current_user(authorization)
    
    month_start = datetime.now(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    total_spent = 0
    category_totals = {}
    recent_transactions = []
    
    async for t in db.transactions.find({"user_id": user.id}, {"_id": 0}).sort("date", -1):
        if isinstance(t['date'], str):
            t_date = datetime.fromisoformat(t['date'])
        else:
            t_date = t['date']
        
        t['date'] = t_date
        
        if t_date >= month_start:
            total_spent += t['amount']
            category_totals[t['category']] = category_totals.get(t['category'], 0) + t['amount']
        
        if len(recent_transactions) < 5:
            recent_transactions.append(Transaction(**t))
    
    top_categories = sorted(
        [{"category": k, "amount": v} for k, v in category_totals.items()],
        key=lambda x: x['amount'],
        reverse=True
    )[:5]
    
    user_data = await db.users.find_one({"id": user.id}, {"_id": 0})
    credits = user_data.get('credits_earned', 0)
    
    transactions_count = await db.transactions.count_documents({"user_id": user.id})
    
    return DashboardStats(
        total_spent=total_spent,
        monthly_limit=user.monthly_limit,
        credits_earned=credits,
        transactions_count=transactions_count,
        top_categories=top_categories,
        recent_transactions=recent_transactions
    )

# AI Insights
@api_router.post("/insights")
async def get_insights(request: InsightRequest, authorization: str = None):
    user = await get_current_user(authorization)
    
    if request.period == "week":
        start_date = datetime.now(timezone.utc) - timedelta(days=7)
    elif request.period == "month":
        start_date = datetime.now(timezone.utc) - timedelta(days=30)
    else:
        start_date = datetime.now(timezone.utc) - timedelta(days=365)
    
    transactions = []
    async for t in db.transactions.find({"user_id": user.id}, {"_id": 0}):
        if isinstance(t['date'], str):
            t_date = datetime.fromisoformat(t['date'])
        else:
            t_date = t['date']
        if t_date >= start_date:
            transactions.append(t)
    
    total = sum(t['amount'] for t in transactions)
    category_breakdown = {}
    for t in transactions:
        category_breakdown[t['category']] = category_breakdown.get(t['category'], 0) + t['amount']
    
    context = f"""User spending data for the past {request.period}:
    Total spent: ₹{total:.2f}
    Monthly limit: ₹{user.monthly_limit:.2f}
    Number of transactions: {len(transactions)}
    Category breakdown: {category_breakdown}
    
    Provide insights and suggestions for better financial management."""
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"insights_{user.id}",
            system_message="You are a financial advisor helping users understand their spending patterns and make better financial decisions."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=context)
        response = await chat.send_message(user_message)
        
        return {
            "insights": response,
            "total_spent": total,
            "category_breakdown": category_breakdown
        }
    except Exception as e:
        return {
            "insights": f"Unable to generate AI insights at the moment. Your spending data: Total: ₹{total:.2f}",
            "total_spent": total,
            "category_breakdown": category_breakdown
        }

# AI Chat Assistant
@api_router.post("/chat")
async def chat_with_ai(message: ChatMessage, authorization: str = None):
    user = await get_current_user(authorization)
    
    transactions = await db.transactions.find({"user_id": user.id}, {"_id": 0}).limit(100).to_list(100)
    total_spent = sum(t['amount'] for t in transactions)
    
    context = f"""User financial context:
    Name: {user.name}
    Monthly limit: ₹{user.monthly_limit}
    Total transactions: {len(transactions)}
    Credits earned: ₹{user.credits_earned}
    
    User question: {message.message}"""
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"chat_{user.id}",
            system_message="You are FINQUEST AI assistant. Help users with their financial queries based on their transaction data. Be helpful and provide actionable advice."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(text=context)
        response = await chat.send_message(user_message)
        
        return {"response": response}
    except Exception as e:
        return {"response": "I'm having trouble connecting right now. Please try again later."}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()