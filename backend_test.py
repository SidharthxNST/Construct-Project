#!/usr/bin/env python3
"""
FINQUEST Backend API Testing Suite
Tests all backend endpoints for the expense tracking platform
"""

import requests
import sys
import json
from datetime import datetime
import time

class FinquestAPITester:
    def __init__(self, base_url="https://expenseguru-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_data = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        
        # Test data
        self.test_email = f"test_user_{int(time.time())}@finquest.com"
        self.test_password = "TestPass123!"
        self.test_name = "Test User"

    def log_test(self, name, success, details="", endpoint=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test_name": name,
            "endpoint": endpoint,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def make_request(self, method, endpoint, data=None, auth_required=True):
        """Make HTTP request with proper headers"""
        url = f"{self.api_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        # Backend expects auth as query parameter, not header (this is a backend bug)
        if auth_required and self.token:
            separator = '&' if '?' in url else '?'
            url += f"{separator}authorization=Bearer {self.token}"
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            
            return response
        except Exception as e:
            print(f"Request failed: {str(e)}")
            return None

    def test_api_health(self):
        """Test if API is running"""
        print("\n🔍 Testing API Health...")
        response = self.make_request('GET', '/', auth_required=False)
        
        if response and response.status_code == 200:
            self.log_test("API Health Check", True, endpoint="/api/")
            return True
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("API Health Check", False, error_msg, "/api/")
            return False

    def test_user_registration(self):
        """Test user registration"""
        print("\n🔍 Testing User Registration...")
        
        data = {
            "email": self.test_email,
            "password": self.test_password,
            "name": self.test_name,
            "monthly_limit": 15000.0
        }
        
        response = self.make_request('POST', '/auth/register', data, auth_required=False)
        
        if response and response.status_code == 200:
            try:
                result = response.json()
                if 'token' in result and 'user' in result:
                    self.token = result['token']
                    self.user_data = result['user']
                    self.log_test("User Registration", True, endpoint="/api/auth/register")
                    return True
                else:
                    self.log_test("User Registration", False, "Missing token or user data", "/api/auth/register")
                    return False
            except:
                self.log_test("User Registration", False, "Invalid JSON response", "/api/auth/register")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_detail = response.json().get('detail', 'Unknown error')
                    error_msg += f", Detail: {error_detail}"
                except:
                    pass
            self.log_test("User Registration", False, error_msg, "/api/auth/register")
            return False

    def test_user_login(self):
        """Test user login"""
        print("\n🔍 Testing User Login...")
        
        data = {
            "email": self.test_email,
            "password": self.test_password
        }
        
        response = self.make_request('POST', '/auth/login', data, auth_required=False)
        
        if response and response.status_code == 200:
            try:
                result = response.json()
                if 'token' in result:
                    self.token = result['token']  # Update token
                    self.log_test("User Login", True, endpoint="/api/auth/login")
                    return True
                else:
                    self.log_test("User Login", False, "Missing token", "/api/auth/login")
                    return False
            except:
                self.log_test("User Login", False, "Invalid JSON response", "/api/auth/login")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("User Login", False, error_msg, "/api/auth/login")
            return False

    def test_get_user_profile(self):
        """Test get current user profile"""
        print("\n🔍 Testing Get User Profile...")
        
        response = self.make_request('GET', '/auth/me')
        
        if response and response.status_code == 200:
            try:
                user = response.json()
                if 'email' in user and user['email'] == self.test_email:
                    self.log_test("Get User Profile", True, endpoint="/api/auth/me")
                    return True
                else:
                    self.log_test("Get User Profile", False, "Invalid user data", "/api/auth/me")
                    return False
            except:
                self.log_test("Get User Profile", False, "Invalid JSON response", "/api/auth/me")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("Get User Profile", False, error_msg, "/api/auth/me")
            return False

    def test_create_transaction(self):
        """Test creating a transaction"""
        print("\n🔍 Testing Create Transaction...")
        
        data = {
            "amount": 250.50,
            "category": "Food",
            "merchant": "Swiggy",
            "payment_method": "Google Pay",
            "location": "College Campus",
            "notes": "Lunch order"
        }
        
        response = self.make_request('POST', '/transactions', data)
        
        if response and response.status_code == 200:
            try:
                transaction = response.json()
                if 'id' in transaction and transaction['amount'] == 250.50:
                    self.transaction_id = transaction['id']  # Store for later tests
                    self.log_test("Create Transaction", True, endpoint="/api/transactions")
                    return True
                else:
                    self.log_test("Create Transaction", False, "Invalid transaction data", "/api/transactions")
                    return False
            except:
                self.log_test("Create Transaction", False, "Invalid JSON response", "/api/transactions")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("Create Transaction", False, error_msg, "/api/transactions")
            return False

    def test_get_transactions(self):
        """Test getting transactions list"""
        print("\n🔍 Testing Get Transactions...")
        
        response = self.make_request('GET', '/transactions')
        
        if response and response.status_code == 200:
            try:
                transactions = response.json()
                if isinstance(transactions, list):
                    self.log_test("Get Transactions", True, f"Found {len(transactions)} transactions", "/api/transactions")
                    return True
                else:
                    self.log_test("Get Transactions", False, "Response is not a list", "/api/transactions")
                    return False
            except:
                self.log_test("Get Transactions", False, "Invalid JSON response", "/api/transactions")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("Get Transactions", False, error_msg, "/api/transactions")
            return False

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        print("\n🔍 Testing Dashboard Stats...")
        
        response = self.make_request('GET', '/dashboard')
        
        if response and response.status_code == 200:
            try:
                stats = response.json()
                required_fields = ['total_spent', 'monthly_limit', 'credits_earned', 'transactions_count']
                if all(field in stats for field in required_fields):
                    self.log_test("Dashboard Stats", True, endpoint="/api/dashboard")
                    return True
                else:
                    missing = [f for f in required_fields if f not in stats]
                    self.log_test("Dashboard Stats", False, f"Missing fields: {missing}", "/api/dashboard")
                    return False
            except:
                self.log_test("Dashboard Stats", False, "Invalid JSON response", "/api/dashboard")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("Dashboard Stats", False, error_msg, "/api/dashboard")
            return False

    def test_update_budget_limit(self):
        """Test updating monthly budget limit"""
        print("\n🔍 Testing Update Budget Limit...")
        
        new_limit = 20000.0
        response = self.make_request('PUT', f'/budgets/monthly-limit?limit={new_limit}', {})
        
        if response and response.status_code == 200:
            try:
                result = response.json()
                if 'limit' in result and result['limit'] == new_limit:
                    self.log_test("Update Budget Limit", True, endpoint="/api/budgets/monthly-limit")
                    return True
                else:
                    self.log_test("Update Budget Limit", False, "Limit not updated correctly", "/api/budgets/monthly-limit")
                    return False
            except:
                self.log_test("Update Budget Limit", False, "Invalid JSON response", "/api/budgets/monthly-limit")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("Update Budget Limit", False, error_msg, "/api/budgets/monthly-limit")
            return False

    def test_ai_chat(self):
        """Test AI chat functionality"""
        print("\n🔍 Testing AI Chat...")
        
        data = {"message": "How much did I spend this month?"}
        response = self.make_request('POST', '/chat', data)
        
        if response and response.status_code == 200:
            try:
                result = response.json()
                if 'response' in result and result['response']:
                    self.log_test("AI Chat", True, endpoint="/api/chat")
                    return True
                else:
                    self.log_test("AI Chat", False, "No response from AI", "/api/chat")
                    return False
            except:
                self.log_test("AI Chat", False, "Invalid JSON response", "/api/chat")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("AI Chat", False, error_msg, "/api/chat")
            return False

    def test_ai_insights(self):
        """Test AI insights generation"""
        print("\n🔍 Testing AI Insights...")
        
        data = {"period": "week"}
        response = self.make_request('POST', '/insights', data)
        
        if response and response.status_code == 200:
            try:
                result = response.json()
                required_fields = ['insights', 'total_spent', 'category_breakdown']
                if all(field in result for field in required_fields):
                    self.log_test("AI Insights", True, endpoint="/api/insights")
                    return True
                else:
                    missing = [f for f in required_fields if f not in result]
                    self.log_test("AI Insights", False, f"Missing fields: {missing}", "/api/insights")
                    return False
            except:
                self.log_test("AI Insights", False, "Invalid JSON response", "/api/insights")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("AI Insights", False, error_msg, "/api/insights")
            return False

    def test_delete_transaction(self):
        """Test deleting a transaction"""
        print("\n🔍 Testing Delete Transaction...")
        
        if not hasattr(self, 'transaction_id'):
            self.log_test("Delete Transaction", False, "No transaction ID available", "/api/transactions/{id}")
            return False
        
        response = self.make_request('DELETE', f'/transactions/{self.transaction_id}')
        
        if response and response.status_code == 200:
            try:
                result = response.json()
                if 'message' in result:
                    self.log_test("Delete Transaction", True, endpoint=f"/api/transactions/{self.transaction_id}")
                    return True
                else:
                    self.log_test("Delete Transaction", False, "No confirmation message", f"/api/transactions/{self.transaction_id}")
                    return False
            except:
                self.log_test("Delete Transaction", False, "Invalid JSON response", f"/api/transactions/{self.transaction_id}")
                return False
        else:
            error_msg = f"Status: {response.status_code if response else 'No response'}"
            self.log_test("Delete Transaction", False, error_msg, f"/api/transactions/{self.transaction_id}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting FINQUEST Backend API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test sequence
        tests = [
            self.test_api_health,
            self.test_user_registration,
            self.test_user_login,
            self.test_get_user_profile,
            self.test_create_transaction,
            self.test_get_transactions,
            self.test_dashboard_stats,
            self.test_update_budget_limit,
            self.test_ai_chat,
            self.test_ai_insights,
            self.test_delete_transaction
        ]
        
        for test in tests:
            try:
                test()
                time.sleep(1)  # Brief pause between tests
            except Exception as e:
                print(f"❌ Test {test.__name__} crashed: {str(e)}")
                self.log_test(test.__name__, False, f"Test crashed: {str(e)}")
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return self.tests_passed, self.tests_run, self.test_results

def main():
    tester = FinquestAPITester()
    passed, total, results = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'tests_passed': passed,
                'tests_total': total,
                'success_rate': (passed/total*100) if total > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'detailed_results': results
        }, f, indent=2)
    
    return 0 if passed == total else 1

if __name__ == "__main__":
    sys.exit(main())