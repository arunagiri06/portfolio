"""
Iteration 9 - QR-based Attendance System Testing
Tests:
1. User Module: QR Code generation via POST /api/public/generate-qr
2. Admin Attendance: Check-in with valid QR (system-generated)
3. Admin Attendance: Check-in with invalid QR (external QR codes rejected)
4. Attendance records storage and retrieval
5. Admin login and auth flows
"""

import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')

class TestAdminAuth:
    """Admin Authentication tests"""
    
    def test_admin_login_success(self):
        """Test admin login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        assert "token" in data
        assert data["username"] == "Arun"
        assert data["role"] == "admin"
        print(f"✓ Admin login successful")
        return data["token"]
    
    def test_admin_login_invalid(self):
        """Test admin login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "WrongUser",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print(f"✓ Invalid login correctly rejected")


class TestPublicQRGeneration:
    """Public QR Code Generation tests (User Module)"""
    
    def test_generate_qr_code_success(self):
        """POST /api/public/generate-qr creates QR code and returns qr_code and qr_id"""
        test_name = f"TEST_User_{uuid.uuid4().hex[:6]}"
        response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": test_name
        })
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert "qr_code" in data, "Response missing qr_code"
        assert "qr_id" in data, "Response missing qr_id"
        assert "name" in data, "Response missing name"
        assert "id" in data, "Response missing id"
        
        # Verify QR code format: IRONFORGE-MEMBER-XXXXXXXX
        assert data["qr_code"].startswith("IRONFORGE-MEMBER-"), f"QR code format invalid: {data['qr_code']}"
        assert data["name"] == test_name
        assert data["status"] == "active"
        assert data["entry_type"] == "member"
        
        print(f"✓ QR generated: {data['qr_code']} for {data['name']}")
        return data


class TestAttendanceCheckin:
    """Admin Attendance Check-in tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        assert response.status_code == 200
        return response.json()["token"]
    
    @pytest.fixture
    def generated_qr(self):
        """Generate a valid QR code for testing"""
        test_name = f"TEST_Checkin_{uuid.uuid4().hex[:6]}"
        response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": test_name
        })
        assert response.status_code == 200
        return response.json()
    
    def test_checkin_with_valid_system_qr(self, admin_token, generated_qr):
        """Valid QR (system-generated) check-in returns success with member name"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": generated_qr["qr_code"], "attendance_type": "member"},
            headers=headers
        )
        
        # Should succeed with 200
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify attendance record
        assert data["member_name"] == generated_qr["name"], f"Name mismatch: {data['member_name']} vs {generated_qr['name']}"
        assert data["qr_code"] == generated_qr["qr_code"]
        assert "check_in" in data
        assert "date" in data
        assert data["attendance_type"] == "member"
        
        print(f"✓ Valid QR check-in successful: {data['member_name']}")
        return data
    
    def test_checkin_with_invalid_external_qr(self, admin_token):
        """Invalid/external QR check-in returns 'Invalid QR Code' error"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # Create a fake external QR code not in the system
        fake_qr = f"EXTERNAL-QR-{uuid.uuid4().hex[:8].upper()}"
        
        response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": fake_qr, "attendance_type": "member"},
            headers=headers
        )
        
        # Should fail with 404
        assert response.status_code == 404, f"Expected 404, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify error message contains "Invalid QR"
        assert "Invalid QR" in data.get("detail", ""), f"Expected 'Invalid QR' in error, got: {data}"
        print(f"✓ External QR correctly rejected with 404")
    
    def test_checkin_with_random_string_qr(self, admin_token):
        """Random string QR check-in returns error"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # Random nonsense QR code
        random_qr = "RANDOM12345NOTVALID"
        
        response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": random_qr, "attendance_type": "member"},
            headers=headers
        )
        
        # Should fail with 404
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print(f"✓ Random QR correctly rejected")
    
    def test_double_checkin_prevented(self, admin_token, generated_qr):
        """Double check-in on same day should be prevented"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # First check-in
        response1 = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": generated_qr["qr_code"], "attendance_type": "member"},
            headers=headers
        )
        assert response1.status_code == 200, f"First check-in failed: {response1.text}"
        
        # Second check-in should fail
        response2 = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": generated_qr["qr_code"], "attendance_type": "member"},
            headers=headers
        )
        assert response2.status_code == 400, f"Expected 400 for double check-in, got {response2.status_code}"
        assert "Already checked in" in response2.json().get("detail", "")
        print(f"✓ Double check-in correctly prevented")


class TestAttendanceRecords:
    """Attendance Records retrieval tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin authentication token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        return response.json()["token"]
    
    def test_get_attendance_records(self, admin_token):
        """Admin can view attendance records"""
        # No auth required for GET /api/attendance
        response = requests.get(f"{BASE_URL}/api/attendance")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list)
        
        # If records exist, verify structure
        if len(data) > 0:
            record = data[0]
            assert "member_name" in record
            assert "date" in record
            assert "check_in" in record
            print(f"✓ Got {len(data)} attendance records with proper structure")
        else:
            print(f"✓ Attendance endpoint working (0 records)")
    
    def test_get_today_attendance_count(self):
        """Get today's attendance count stats"""
        response = requests.get(f"{BASE_URL}/api/attendance/today/count")
        assert response.status_code == 200
        
        data = response.json()
        assert "date" in data
        assert "member_checkins" in data
        assert "trainer_checkins" in data
        assert "members_in_gym" in data
        assert "trainers_in_gym" in data
        print(f"✓ Today's stats: {data['member_checkins']} member check-ins")


class TestUserSidebar:
    """Verify User Module Sidebar endpoints"""
    
    def test_public_workouts_endpoint(self):
        """GET /api/public/workouts works"""
        response = requests.get(f"{BASE_URL}/api/public/workouts")
        assert response.status_code == 200
        print(f"✓ Public workouts endpoint working")
    
    def test_public_classes_endpoint(self):
        """GET /api/public/classes works"""
        response = requests.get(f"{BASE_URL}/api/public/classes")
        assert response.status_code == 200
        print(f"✓ Public classes endpoint working")
    
    def test_calorie_food_items_endpoint(self):
        """GET /api/calorie/food-items works"""
        response = requests.get(f"{BASE_URL}/api/calorie/food-items")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 20, f"Expected 20 food items, got {len(data)}"
        print(f"✓ Food items endpoint working (20 items)")
    
    def test_feedback_submission(self):
        """POST /api/feedback works"""
        test_feedback = {
            "member_name": f"TEST_FeedbackUser_{uuid.uuid4().hex[:4]}",
            "email": "test@example.com",
            "rating": 5,
            "message": "Test feedback message",
            "category": "general"
        }
        response = requests.post(f"{BASE_URL}/api/feedback", json=test_feedback)
        assert response.status_code == 200
        data = response.json()
        assert data["member_name"] == test_feedback["member_name"]
        print(f"✓ Feedback submission working")


class TestDashboard:
    """Dashboard Stats endpoint"""
    
    def test_dashboard_stats(self):
        """GET /api/dashboard/stats works"""
        response = requests.get(f"{BASE_URL}/api/dashboard/stats")
        assert response.status_code == 200
        data = response.json()
        assert "total_members" in data
        assert "total_trainers" in data
        assert "total_classes" in data
        print(f"✓ Dashboard stats: {data['total_members']} members, {data['total_trainers']} trainers")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
