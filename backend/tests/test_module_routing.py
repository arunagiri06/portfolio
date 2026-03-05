"""
Backend API tests for IronForge Gym Management - Module Routing Update
Tests public endpoints used by User Module and Admin authentication
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestPublicWorkoutsEndpoint:
    """Tests for /api/public/workouts endpoint (User Module)"""
    
    def test_get_public_workouts_success(self):
        """GET /api/public/workouts returns list of workouts"""
        response = requests.get(f"{BASE_URL}/api/public/workouts")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        
        if len(data) > 0:
            workout = data[0]
            assert "name" in workout, "Workout should have 'name' field"
            assert "trainer_name" in workout, "Workout should have 'trainer_name' field"
            assert "difficulty" in workout, "Workout should have 'difficulty' field"
            print(f"SUCCESS: Found {len(data)} public workouts")


class TestPublicClassesEndpoint:
    """Tests for /api/public/classes endpoint (User Module)"""
    
    def test_get_public_classes_success(self):
        """GET /api/public/classes returns list of classes"""
        response = requests.get(f"{BASE_URL}/api/public/classes")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        
        if len(data) > 0:
            gym_class = data[0]
            assert "name" in gym_class, "Class should have 'name' field"
            assert "trainer_name" in gym_class, "Class should have 'trainer_name' field"
            assert "day_of_week" in gym_class, "Class should have 'day_of_week' field"
            assert "capacity" in gym_class, "Class should have 'capacity' field"
            assert "enrolled" in gym_class, "Class should have 'enrolled' field"
            print(f"SUCCESS: Found {len(data)} public classes")


class TestCalorieEndpoints:
    """Tests for calorie-related endpoints (User Module)"""
    
    def test_get_food_items_success(self):
        """GET /api/calorie/food-items returns food database"""
        response = requests.get(f"{BASE_URL}/api/calorie/food-items")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        assert len(data) > 0, "Food database should not be empty"
        
        food_item = data[0]
        assert "name" in food_item, "Food item should have 'name' field"
        assert "calories" in food_item, "Food item should have 'calories' field"
        assert "protein" in food_item, "Food item should have 'protein' field"
        assert "carbs" in food_item, "Food item should have 'carbs' field"
        assert "fat" in food_item, "Food item should have 'fat' field"
        print(f"SUCCESS: Found {len(data)} food items in database")
    
    def test_calculate_bmr_male(self):
        """POST /api/calorie/calculate-bmr calculates BMR for male"""
        payload = {
            "age": 30,
            "gender": "male",
            "weight_kg": 70,
            "height_cm": 170,
            "activity_level": "moderate"
        }
        response = requests.post(f"{BASE_URL}/api/calorie/calculate-bmr", json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "bmr" in data, "Response should have 'bmr' field"
        assert "tdee" in data, "Response should have 'tdee' field"
        assert "weight_loss" in data, "Response should have 'weight_loss' field"
        assert "weight_gain" in data, "Response should have 'weight_gain' field"
        
        # Verify BMR calculation (Mifflin-St Jeor equation for males)
        # BMR = 10 * weight + 6.25 * height - 5 * age + 5
        expected_bmr = 10 * 70 + 6.25 * 170 - 5 * 30 + 5
        assert abs(data["bmr"] - expected_bmr) < 1, f"BMR calculation mismatch: expected {expected_bmr}, got {data['bmr']}"
        print(f"SUCCESS: BMR calculated: {data['bmr']}, TDEE: {data['tdee']}")
    
    def test_calculate_bmr_female(self):
        """POST /api/calorie/calculate-bmr calculates BMR for female"""
        payload = {
            "age": 25,
            "gender": "female",
            "weight_kg": 60,
            "height_cm": 165,
            "activity_level": "light"
        }
        response = requests.post(f"{BASE_URL}/api/calorie/calculate-bmr", json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        # BMR = 10 * weight + 6.25 * height - 5 * age - 161
        expected_bmr = 10 * 60 + 6.25 * 165 - 5 * 25 - 161
        assert abs(data["bmr"] - expected_bmr) < 1, f"BMR calculation mismatch: expected {expected_bmr}, got {data['bmr']}"
        print(f"SUCCESS: Female BMR calculated: {data['bmr']}, TDEE: {data['tdee']}")


class TestFeedbackEndpoint:
    """Tests for feedback submission endpoint (User Module)"""
    
    def test_submit_feedback_success(self):
        """POST /api/feedback creates new feedback entry"""
        import uuid
        unique_id = str(uuid.uuid4())[:8]
        
        payload = {
            "member_name": f"TEST_User_{unique_id}",
            "email": f"test_{unique_id}@example.com",
            "rating": 5,
            "message": "This is a test feedback submission from automated testing",
            "category": "general"
        }
        response = requests.post(f"{BASE_URL}/api/feedback", json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "id" in data, "Response should have 'id' field"
        assert data["member_name"] == payload["member_name"], "Member name should match"
        assert data["rating"] == payload["rating"], "Rating should match"
        assert data["message"] == payload["message"], "Message should match"
        assert data["status"] == "new", "Initial status should be 'new'"
        print(f"SUCCESS: Feedback submitted with ID: {data['id']}")


class TestAdminAuthentication:
    """Tests for admin authentication endpoints"""
    
    def test_admin_login_success(self):
        """POST /api/auth/login with valid credentials returns token"""
        payload = {
            "username": "Arun",
            "password": "arun@1234"
        }
        response = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "token" in data, "Response should have 'token' field"
        assert "username" in data, "Response should have 'username' field"
        assert data["username"] == "Arun", "Username should match"
        print(f"SUCCESS: Admin login successful, token received")
        return data["token"]
    
    def test_admin_login_invalid_credentials(self):
        """POST /api/auth/login with invalid credentials returns 401"""
        payload = {
            "username": "InvalidUser",
            "password": "wrongpassword"
        }
        response = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print(f"SUCCESS: Invalid login correctly rejected with 401")
    
    def test_verify_auth_success(self):
        """GET /api/auth/verify with valid token returns success"""
        # First login to get token
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        token = login_response.json()["token"]
        
        # Verify token
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/api/auth/verify", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert data["valid"] == True, "Token should be valid"
        print(f"SUCCESS: Token verification successful")
    
    def test_verify_auth_invalid_token(self):
        """GET /api/auth/verify with invalid token returns 401"""
        headers = {"Authorization": "Bearer invalid_token_here"}
        response = requests.get(f"{BASE_URL}/api/auth/verify", headers=headers)
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print(f"SUCCESS: Invalid token correctly rejected with 401")


class TestDashboardStats:
    """Tests for admin dashboard stats endpoint"""
    
    def test_get_dashboard_stats(self):
        """GET /api/dashboard/stats returns dashboard statistics"""
        response = requests.get(f"{BASE_URL}/api/dashboard/stats")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "total_members" in data, "Should have 'total_members'"
        assert "active_members" in data, "Should have 'active_members'"
        assert "total_revenue" in data, "Should have 'total_revenue'"
        assert "total_trainers" in data, "Should have 'total_trainers'"
        assert "total_classes" in data, "Should have 'total_classes'"
        assert "plan_distribution" in data, "Should have 'plan_distribution'"
        assert "membership_status" in data, "Should have 'membership_status'"
        print(f"SUCCESS: Dashboard stats retrieved - {data['total_members']} members, ₹{data['total_revenue']} revenue")


class TestProtectedEndpoints:
    """Tests to verify protected endpoints require authentication"""
    
    def test_members_create_requires_auth(self):
        """POST /api/members requires authentication"""
        payload = {
            "name": "Unauthorized User",
            "email": "unauth@test.com",
            "phone": "1234567890"
        }
        response = requests.post(f"{BASE_URL}/api/members", json=payload)
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print(f"SUCCESS: Members create endpoint is protected")
    
    def test_feedback_list_requires_auth(self):
        """GET /api/feedback (list all) requires authentication"""
        response = requests.get(f"{BASE_URL}/api/feedback")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print(f"SUCCESS: Feedback list endpoint is protected")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
