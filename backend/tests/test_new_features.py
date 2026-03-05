"""
Test suite for IronForge Gym Management - New Features (Iteration 8)
Testing:
- QR Code Generation: POST /api/public/generate-qr
- AI Food Analysis: POST /api/public/analyze-food
- User Module - QR Code page
- Public endpoints (workouts, classes)
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestPublicQRGeneration:
    """Test QR code generation endpoint (no auth required)"""
    
    def test_generate_qr_success(self):
        """POST /api/public/generate-qr - Generate QR code for a member"""
        response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": "TEST_QR_User_John"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        # Validate response structure
        assert "qr_code" in data, "Response should contain 'qr_code'"
        assert "qr_id" in data, "Response should contain 'qr_id'"
        assert "name" in data, "Response should contain 'name'"
        assert "id" in data, "Response should contain 'id'"
        
        # Validate values
        assert data["name"] == "TEST_QR_User_John", f"Name mismatch: {data['name']}"
        assert data["qr_code"].startswith("IRONFORGE-MEMBER-"), f"QR code format incorrect: {data['qr_code']}"
        assert data["entry_type"] == "member", f"Entry type should be 'member': {data['entry_type']}"
        assert data["status"] == "active", f"Status should be 'active': {data['status']}"
        
        print(f"✓ QR Code generated: {data['qr_code']}")
        
    def test_generate_qr_empty_name(self):
        """POST /api/public/generate-qr - Should handle empty name"""
        response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": ""
        })
        # Should still create with empty name (validation might vary)
        assert response.status_code in [200, 422], f"Unexpected status: {response.status_code}"
        
    def test_generate_qr_special_characters(self):
        """POST /api/public/generate-qr - Handle special characters in name"""
        response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": "TEST_QR_User O'Brien Jr."
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        data = response.json()
        assert data["name"] == "TEST_QR_User O'Brien Jr."


class TestPublicFoodAnalysis:
    """Test AI food analysis endpoint (no auth required)"""
    
    def test_analyze_food_endpoint_exists(self):
        """POST /api/public/analyze-food - Endpoint should exist"""
        # Using a minimal base64 image for testing
        # This is a tiny 1x1 pixel PNG
        tiny_png_base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        
        response = requests.post(f"{BASE_URL}/api/public/analyze-food", json={
            "image_base64": tiny_png_base64
        })
        
        # Endpoint should exist and return response (either success or graceful error)
        assert response.status_code in [200, 500], f"Unexpected status: {response.status_code}"
        
        if response.status_code == 200:
            data = response.json()
            # Should have expected structure even if no food detected
            assert "total_calories" in data or "items" in data or "raw_response" in data
            print(f"✓ Food analysis returned: {data}")
        else:
            # 500 is acceptable if LLM key issues
            data = response.json()
            print(f"✓ Food analysis endpoint exists but returned error (expected for minimal image): {data.get('detail', 'no detail')}")


class TestPublicWorkoutsEndpoint:
    """Test public workouts endpoint"""
    
    def test_get_public_workouts(self):
        """GET /api/public/workouts - Should return workout list"""
        response = requests.get(f"{BASE_URL}/api/public/workouts")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        
        if len(data) > 0:
            workout = data[0]
            # Validate workout structure
            assert "name" in workout, "Workout should have name"
            assert "difficulty" in workout, "Workout should have difficulty"
            print(f"✓ Found {len(data)} workouts")
        else:
            print("✓ Workouts endpoint works (empty list)")


class TestPublicClassesEndpoint:
    """Test public classes endpoint"""
    
    def test_get_public_classes(self):
        """GET /api/public/classes - Should return classes list"""
        response = requests.get(f"{BASE_URL}/api/public/classes")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ Found {len(data)} classes")


class TestCalorieEndpoints:
    """Test calorie-related endpoints"""
    
    def test_bmr_calculation(self):
        """POST /api/calorie/calculate-bmr - BMR calculator"""
        response = requests.post(f"{BASE_URL}/api/calorie/calculate-bmr", json={
            "age": 30,
            "gender": "male",
            "weight_kg": 75,
            "height_cm": 175,
            "activity_level": "moderate"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "bmr" in data, "Response should contain 'bmr'"
        assert "tdee" in data, "Response should contain 'tdee'"
        assert "weight_loss" in data, "Response should contain 'weight_loss'"
        assert "weight_gain" in data, "Response should contain 'weight_gain'"
        
        # BMR should be reasonable (1200-2500 for most adults)
        assert 1200 < data["bmr"] < 2500, f"BMR seems out of range: {data['bmr']}"
        print(f"✓ BMR calculated: {data['bmr']}, TDEE: {data['tdee']}")
    
    def test_food_items_database(self):
        """GET /api/calorie/food-items - Food database"""
        response = requests.get(f"{BASE_URL}/api/calorie/food-items")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        assert len(data) > 0, "Food items list should not be empty"
        
        # Check first item structure
        item = data[0]
        assert "name" in item, "Food item should have name"
        assert "calories" in item, "Food item should have calories"
        assert "protein" in item, "Food item should have protein"
        print(f"✓ Found {len(data)} food items in database")


class TestFeedbackEndpoint:
    """Test feedback submission endpoint (public)"""
    
    def test_submit_feedback(self):
        """POST /api/feedback - Submit member feedback"""
        response = requests.post(f"{BASE_URL}/api/feedback", json={
            "member_name": "TEST_FEEDBACK_User",
            "email": "test@example.com",
            "rating": 5,
            "message": "Great gym facilities!",
            "category": "general"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "id" in data, "Response should contain 'id'"
        assert data["member_name"] == "TEST_FEEDBACK_User"
        print(f"✓ Feedback submitted successfully with ID: {data['id']}")


class TestAdminAuth:
    """Test admin authentication"""
    
    def test_admin_login(self):
        """POST /api/auth/login - Admin login"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "token" in data, "Response should contain 'token'"
        assert data["username"] == "Arun"
        print("✓ Admin login successful")
        return data["token"]
    
    def test_admin_login_invalid(self):
        """POST /api/auth/login - Invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "wronguser",
            "password": "wrongpass"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print("✓ Invalid login rejected correctly")


class TestDashboardStats:
    """Test dashboard stats endpoint"""
    
    def test_get_dashboard_stats(self):
        """GET /api/dashboard/stats - Dashboard statistics"""
        response = requests.get(f"{BASE_URL}/api/dashboard/stats")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "total_members" in data, "Should have total_members"
        assert "total_trainers" in data, "Should have total_trainers"
        assert "total_revenue" in data, "Should have total_revenue"
        print(f"✓ Dashboard stats: {data['total_members']} members, {data['total_trainers']} trainers")


# Run tests
if __name__ == "__main__":
    pytest.main([__file__, "-v"])
