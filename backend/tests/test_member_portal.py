"""
Test Member Portal - Self-Service Feature
Tests member login, profile, attendance, stats endpoints
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestMemberLogin:
    """Member login endpoint tests"""
    
    def test_member_login_valid_email(self):
        """Test member login with valid seeded email (alex@email.com)"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "alex@email.com"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "token" in data, "Response should contain token"
        assert "member" in data, "Response should contain member data"
        assert data["member"]["email"] == "alex@email.com"
        assert data["member"]["name"] == "Alex Johnson"
        
    def test_member_login_invalid_email(self):
        """Test member login with non-existent email"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "notexist@email.com"
        })
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        data = response.json()
        assert "detail" in data
        assert "not found" in data["detail"].lower() or "no member" in data["detail"].lower()
    
    def test_member_login_empty_email(self):
        """Test member login with empty email"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": ""
        })
        # Should return 404 since no member has empty email
        assert response.status_code == 404


class TestMemberProfile:
    """Member profile endpoint tests"""
    
    @pytest.fixture
    def member_token(self):
        """Get member token for alex@email.com"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "alex@email.com"
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Member login failed")
    
    def test_get_profile_with_auth(self, member_token):
        """Test getting member profile with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/member/profile",
            headers={"Authorization": f"Bearer {member_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data["email"] == "alex@email.com"
        assert data["name"] == "Alex Johnson"
        assert "membership_plan" in data
        assert "membership_status" in data
    
    def test_get_profile_without_auth(self):
        """Test getting profile without authorization"""
        response = requests.get(f"{BASE_URL}/api/member/profile")
        assert response.status_code == 401
    
    def test_get_profile_invalid_token(self):
        """Test getting profile with invalid token"""
        response = requests.get(
            f"{BASE_URL}/api/member/profile",
            headers={"Authorization": "Bearer invalid_token_here"}
        )
        assert response.status_code == 401


class TestMemberAttendance:
    """Member attendance history endpoint tests"""
    
    @pytest.fixture
    def member_token(self):
        """Get member token for alex@email.com"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "alex@email.com"
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Member login failed")
    
    def test_get_attendance_with_auth(self, member_token):
        """Test getting member attendance with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/member/attendance",
            headers={"Authorization": f"Bearer {member_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "records" in data, "Should contain records array"
        assert "stats" in data, "Should contain stats object"
        # Stats structure validation
        stats = data["stats"]
        assert "total_visits" in stats
        assert "this_month_visits" in stats
        assert "current_streak" in stats
    
    def test_get_attendance_without_auth(self):
        """Test getting attendance without authorization"""
        response = requests.get(f"{BASE_URL}/api/member/attendance")
        assert response.status_code == 401


class TestMemberStats:
    """Member comprehensive stats endpoint tests"""
    
    @pytest.fixture
    def member_token(self):
        """Get member token for alex@email.com"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "alex@email.com"
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Member login failed")
    
    def test_get_stats_with_auth(self, member_token):
        """Test getting member stats with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/member/stats",
            headers={"Authorization": f"Bearer {member_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Validate stats structure
        assert "total_visits" in data
        assert "total_workouts" in data
        assert "total_workout_minutes" in data
        assert "this_month_visits" in data
        assert "this_month_workouts" in data
        assert "weekly_activity" in data
        
        # Validate weekly activity structure (should have 7 days)
        weekly = data["weekly_activity"]
        assert len(weekly) == 7, "Weekly activity should have 7 days"
        for day in weekly:
            assert "date" in day
            assert "day" in day
            assert "visits" in day
            assert "workouts" in day
    
    def test_get_stats_without_auth(self):
        """Test getting stats without authorization"""
        response = requests.get(f"{BASE_URL}/api/member/stats")
        assert response.status_code == 401


class TestMemberWorkoutLogs:
    """Member workout logs endpoint tests"""
    
    @pytest.fixture
    def member_token(self):
        """Get member token for alex@email.com"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "alex@email.com"
        })
        if response.status_code == 200:
            return response.json().get("token")
        pytest.skip("Member login failed")
    
    @pytest.fixture
    def member_id(self):
        """Get member ID for alex@email.com"""
        response = requests.post(f"{BASE_URL}/api/member/login", json={
            "email": "alex@email.com"
        })
        if response.status_code == 200:
            return response.json().get("member", {}).get("id")
        pytest.skip("Member login failed")
    
    def test_get_workout_logs_with_auth(self, member_token):
        """Test getting workout logs with valid token"""
        response = requests.get(
            f"{BASE_URL}/api/member/workout-logs",
            headers={"Authorization": f"Bearer {member_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert isinstance(data, list), "Should return list of workout logs"
    
    def test_create_workout_log(self, member_token, member_id):
        """Test creating a workout log"""
        payload = {
            "member_id": member_id,
            "workout_id": "test-workout-id",
            "workout_name": "TEST Full Body Blast",
            "completed_exercises": "Squats, Push-ups",
            "duration_min": 45,
            "notes": "Test workout log"
        }
        response = requests.post(
            f"{BASE_URL}/api/member/workout-logs",
            headers={"Authorization": f"Bearer {member_token}"},
            json=payload
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert data["workout_name"] == "TEST Full Body Blast"
        assert data["duration_min"] == 45
        assert "completed_at" in data
        assert "id" in data
    
    def test_create_workout_log_for_another_member(self, member_token):
        """Test that member cannot log workout for another member"""
        payload = {
            "member_id": "different-member-id",
            "workout_id": "test-workout-id",
            "workout_name": "Some Workout",
            "duration_min": 30
        }
        response = requests.post(
            f"{BASE_URL}/api/member/workout-logs",
            headers={"Authorization": f"Bearer {member_token}"},
            json=payload
        )
        assert response.status_code == 403, "Should reject workout for another member"
    
    def test_get_workout_logs_without_auth(self):
        """Test getting workout logs without authorization"""
        response = requests.get(f"{BASE_URL}/api/member/workout-logs")
        assert response.status_code == 401


# Ensure seed data exists for testing
class TestSeedData:
    """Ensure seed data exists"""
    
    def test_seed_data_exists_or_create(self):
        """Create seed data if not present"""
        response = requests.post(f"{BASE_URL}/api/seed")
        # Either data created or already exists
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
