"""
Backend API tests for Stripe payment integration and public portal endpoints.
Tests new features: Stripe checkout, status endpoint, public gym-info.
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestStripeCheckout:
    """Stripe payment checkout endpoint tests"""
    
    def test_stripe_checkout_success_high_price_plan(self):
        """Test Stripe checkout with Elite Annual plan (₹249.99 - above minimum)"""
        # First get plans to find a valid plan_id
        plans_res = requests.get(f"{BASE_URL}/api/public/plans")
        assert plans_res.status_code == 200
        plans = plans_res.json()
        
        # Find Elite Annual plan (highest priced)
        elite_plan = next((p for p in plans if "Elite" in p["name"]), plans[-1])
        
        # Create checkout session
        response = requests.post(f"{BASE_URL}/api/stripe/checkout", json={
            "plan_id": elite_plan["id"],
            "origin_url": "https://attendance-qrcode.preview.emergentagent.com"
        })
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Validate response structure
        assert "url" in data, "Checkout response should contain URL"
        assert "session_id" in data, "Checkout response should contain session_id"
        assert data["url"].startswith("https://checkout.stripe.com"), "URL should be Stripe checkout URL"
        assert "cs_test_" in data["session_id"], "Session ID should be test mode session"
        
        return data["session_id"]
    
    def test_stripe_checkout_mid_price_plan(self):
        """Test Stripe checkout with Pro Quarterly plan (₹79.99)"""
        plans_res = requests.get(f"{BASE_URL}/api/public/plans")
        plans = plans_res.json()
        
        pro_plan = next((p for p in plans if "Pro" in p["name"]), None)
        if not pro_plan:
            pytest.skip("Pro plan not found")
        
        response = requests.post(f"{BASE_URL}/api/stripe/checkout", json={
            "plan_id": pro_plan["id"],
            "origin_url": "https://attendance-qrcode.preview.emergentagent.com"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert "url" in data
        assert "session_id" in data
    
    def test_stripe_checkout_low_price_plan_fails(self):
        """Test Stripe checkout with Basic Monthly (₹29.99) - expected to fail due to Stripe minimum"""
        plans_res = requests.get(f"{BASE_URL}/api/public/plans")
        plans = plans_res.json()
        
        basic_plan = next((p for p in plans if "Basic" in p["name"]), None)
        if not basic_plan:
            pytest.skip("Basic plan not found")
        
        response = requests.post(f"{BASE_URL}/api/stripe/checkout", json={
            "plan_id": basic_plan["id"],
            "origin_url": "https://attendance-qrcode.preview.emergentagent.com"
        })
        
        # This will fail due to Stripe minimum amount requirement
        # ₹29.99 converts to ~$0.33 which is below 50 cents minimum
        assert response.status_code == 500, f"Low price plan should fail: {response.text}"
    
    def test_stripe_checkout_invalid_plan(self):
        """Test Stripe checkout with non-existent plan"""
        response = requests.post(f"{BASE_URL}/api/stripe/checkout", json={
            "plan_id": "non-existent-plan-id",
            "origin_url": "https://attendance-qrcode.preview.emergentagent.com"
        })
        
        assert response.status_code == 404
        data = response.json()
        assert "detail" in data
        assert "not found" in data["detail"].lower()


class TestStripeStatus:
    """Stripe payment status endpoint tests"""
    
    def test_stripe_status_valid_session(self):
        """Test status check for valid session"""
        # First create a checkout session
        plans_res = requests.get(f"{BASE_URL}/api/public/plans")
        plans = plans_res.json()
        elite_plan = next((p for p in plans if "Elite" in p["name"]), plans[-1])
        
        checkout_res = requests.post(f"{BASE_URL}/api/stripe/checkout", json={
            "plan_id": elite_plan["id"],
            "origin_url": "https://attendance-qrcode.preview.emergentagent.com"
        })
        
        if checkout_res.status_code != 200:
            pytest.skip("Couldn't create checkout session")
        
        session_id = checkout_res.json()["session_id"]
        
        # Check status
        response = requests.get(f"{BASE_URL}/api/stripe/status/{session_id}")
        assert response.status_code == 200
        
        data = response.json()
        assert "status" in data
        assert "payment_status" in data
        assert "amount_total" in data
        assert "currency" in data
        
        # Unpaid session should have these values
        assert data["payment_status"] == "unpaid"
        assert data["status"] in ["open", "complete", "expired"]
        assert data["currency"] == "inr"
    
    def test_stripe_status_invalid_session(self):
        """Test status check for non-existent session"""
        response = requests.get(f"{BASE_URL}/api/stripe/status/invalid_session_id_123")
        
        # Should return 500 due to Stripe API error
        assert response.status_code == 500


class TestPublicGymInfo:
    """Public gym info endpoint tests"""
    
    def test_gym_info_returns_counts(self):
        """Test that gym info returns all required counts"""
        response = requests.get(f"{BASE_URL}/api/public/gym-info")
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify all required fields exist
        assert "total_members" in data, "Should have total_members count"
        assert "total_trainers" in data, "Should have total_trainers count"
        assert "total_classes" in data, "Should have total_classes count"
        assert "total_workouts" in data, "Should have total_workouts count"
        
        # All values should be non-negative integers
        assert isinstance(data["total_members"], int) and data["total_members"] >= 0
        assert isinstance(data["total_trainers"], int) and data["total_trainers"] >= 0
        assert isinstance(data["total_classes"], int) and data["total_classes"] >= 0
        assert isinstance(data["total_workouts"], int) and data["total_workouts"] >= 0


class TestPublicEndpoints:
    """Public portal endpoints tests"""
    
    def test_public_workouts(self):
        """Test public workouts endpoint"""
        response = requests.get(f"{BASE_URL}/api/public/workouts")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_public_classes(self):
        """Test public classes endpoint"""
        response = requests.get(f"{BASE_URL}/api/public/classes")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_public_plans(self):
        """Test public plans endpoint"""
        response = requests.get(f"{BASE_URL}/api/public/plans")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        
        # Each plan should have required fields
        for plan in data:
            assert "id" in plan
            assert "name" in plan
            assert "price" in plan
            assert "duration_months" in plan


class TestAuthEndpoints:
    """Authentication endpoint tests"""
    
    def test_login_success(self):
        """Test successful admin login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        
        assert response.status_code == 200
        data = response.json()
        
        assert "token" in data
        assert "username" in data
        assert data["username"] == "Arun"
        assert "role" in data
        assert data["role"] == "admin"
    
    def test_login_invalid_credentials(self):
        """Test login with wrong credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "wrong",
            "password": "wrong"
        })
        
        assert response.status_code == 401
    
    def test_verify_auth_with_valid_token(self):
        """Test auth verification with valid token"""
        # First login to get token
        login_res = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        token = login_res.json()["token"]
        
        # Verify token
        response = requests.get(f"{BASE_URL}/api/auth/verify", headers={
            "Authorization": f"Bearer {token}"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["valid"] == True
        assert data["username"] == "Arun"


class TestDashboardStats:
    """Dashboard stats endpoint tests"""
    
    def test_dashboard_stats(self):
        """Test dashboard stats endpoint"""
        response = requests.get(f"{BASE_URL}/api/dashboard/stats")
        
        assert response.status_code == 200
        data = response.json()
        
        # Verify required fields
        assert "total_members" in data
        assert "active_members" in data
        assert "total_trainers" in data
        assert "total_classes" in data
        assert "total_revenue" in data
        assert "recent_payments" in data
        assert "recent_members" in data
        assert "plan_distribution" in data
        assert "membership_status" in data


class TestFeedbackEndpoint:
    """Feedback submission endpoint tests"""
    
    def test_submit_feedback_public(self):
        """Test public feedback submission"""
        response = requests.post(f"{BASE_URL}/api/feedback", json={
            "member_name": "TEST_PublicUser",
            "email": "test@example.com",
            "rating": 5,
            "message": "Great gym! Love the new features.",
            "category": "general"
        })
        
        assert response.status_code == 200
        data = response.json()
        
        assert data["member_name"] == "TEST_PublicUser"
        assert data["rating"] == 5
        assert "id" in data


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
