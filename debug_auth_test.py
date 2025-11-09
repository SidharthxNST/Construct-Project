#!/usr/bin/env python3
"""
Debug authentication issue in FINQUEST backend
"""

import requests
import json

BASE_URL = "https://expenseguru-2.preview.emergentagent.com"
API_URL = f"{BASE_URL}/api"

def test_auth_debug():
    print("🔍 Debugging Authentication Issue...")
    
    # First register a user
    register_data = {
        "email": "debug_test@finquest.com",
        "password": "TestPass123!",
        "name": "Debug User",
        "monthly_limit": 10000.0
    }
    
    print("\n1. Testing Registration...")
    response = requests.post(f"{API_URL}/auth/register", json=register_data)
    print(f"Registration Status: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        token = result.get('token')
        print(f"Token received: {token[:20]}..." if token else "No token")
        
        # Test different ways to pass authorization
        print("\n2. Testing /auth/me with different auth methods...")
        
        # Method 1: Standard Authorization header
        headers1 = {'Authorization': f'Bearer {token}'}
        response1 = requests.get(f"{API_URL}/auth/me", headers=headers1)
        print(f"Method 1 (Header): Status {response1.status_code}")
        
        # Method 2: As query parameter
        response2 = requests.get(f"{API_URL}/auth/me?authorization=Bearer {token}")
        print(f"Method 2 (Query): Status {response2.status_code}")
        
        # Method 3: As form data
        response3 = requests.get(f"{API_URL}/auth/me", data={'authorization': f'Bearer {token}'})
        print(f"Method 3 (Form): Status {response3.status_code}")
        
        # Method 4: In request body
        response4 = requests.get(f"{API_URL}/auth/me", json={'authorization': f'Bearer {token}'})
        print(f"Method 4 (JSON): Status {response4.status_code}")
        
        if response1.status_code == 200:
            print("✅ Standard Authorization header works!")
        elif response2.status_code == 200:
            print("✅ Query parameter works!")
        elif response3.status_code == 200:
            print("✅ Form data works!")
        elif response4.status_code == 200:
            print("✅ JSON body works!")
        else:
            print("❌ None of the auth methods work!")
            print("This indicates a backend authentication bug.")
    else:
        print("❌ Registration failed, cannot test auth")

if __name__ == "__main__":
    test_auth_debug()