"""
Test file for QR Attendance Bug Fix - Iteration 10
Tests:
1. Login API with Arun/arun@1234
2. POST /api/attendance/checkin with valid member QR code (IRONFORGE-MEMBER-XXXX format)
3. POST /api/attendance/checkin with invalid/external QR code returns 404
4. POST /api/public/generate-qr generates QR in correct format and can be used for check-in
5. POST /api/attendance/checkout/{id} checks out a person
6. GET /api/attendance returns attendance records
7. GET /api/attendance/today/count returns today's stats
8. GET /api/members returns members with qr_code in IRONFORGE-MEMBER-XXXX format
9. GET /api/trainers returns trainers
"""

import pytest
import requests
import os
import time
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestAuthLogin:
    """Test authentication endpoints"""
    
    def test_login_with_valid_credentials(self):
        """Test admin login with Arun/arun@1234"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "token" in data, "No token in response"
        assert data.get("username") == "Arun"
        assert data.get("role") == "admin"
        print(f"✓ Login successful, token received")

    def test_login_with_invalid_credentials(self):
        """Test login with invalid credentials returns 401"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "invalid",
            "password": "wrong"
        })
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        print(f"✓ Invalid credentials correctly rejected with 401")


class TestQRAttendanceCheckin:
    """Test QR-based attendance check-in"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token for tests"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        self.token = response.json().get("token")
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_checkin_with_valid_member_qr(self):
        """Test check-in with a valid seeded member QR code (IRONFORGE-MEMBER-AJ001MEM)"""
        # First get members to find a valid QR code
        members_response = requests.get(f"{BASE_URL}/api/members")
        members = members_response.json()
        
        # Find a member with IRONFORGE format QR
        valid_qr = None
        for member in members:
            qr = member.get("qr_code", "")
            if qr.startswith("IRONFORGE-MEMBER-"):
                valid_qr = qr
                break
        
        if not valid_qr:
            pytest.skip("No members with IRONFORGE-MEMBER format QR code found")
        
        print(f"Testing with QR code: {valid_qr}")
        
        # Try to check in with valid QR - may fail if already checked in
        response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": valid_qr, "attendance_type": "member"},
            headers=self.headers
        )
        
        # Either 200 (success) or 400 (already checked in) are valid
        assert response.status_code in [200, 400], f"Unexpected status: {response.status_code}, {response.text}"
        
        if response.status_code == 200:
            data = response.json()
            assert "member_name" in data
            assert "id" in data
            print(f"✓ Check-in successful for {data['member_name']}")
        else:
            assert "Already checked in" in response.json().get("detail", "")
            print(f"✓ Member already checked in today (expected behavior)")
    
    def test_checkin_with_invalid_external_qr(self):
        """Test check-in with invalid/external QR returns 404 with 'Invalid QR Code' message"""
        response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": "EXTERNAL-QR-12345", "attendance_type": "member"},
            headers=self.headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        detail = response.json().get("detail", "")
        assert "Invalid QR Code" in detail, f"Expected 'Invalid QR Code' message, got: {detail}"
        print(f"✓ Invalid QR code correctly rejected with 404 and message: {detail}")
    
    def test_checkin_with_random_qr(self):
        """Test check-in with random/arbitrary QR string returns 404"""
        response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": f"RANDOM-{uuid.uuid4()}", "attendance_type": "member"},
            headers=self.headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print(f"✓ Random QR code correctly rejected with 404")


class TestPublicQRGeneration:
    """Test public QR generation and usage"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token for tests"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        self.token = response.json().get("token")
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_generate_qr_format(self):
        """Test POST /api/public/generate-qr generates QR in IRONFORGE-MEMBER-XXXX format"""
        unique_name = f"TestUser_{uuid.uuid4().hex[:6]}"
        response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": unique_name
        })
        
        assert response.status_code == 200, f"QR generation failed: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert "qr_code" in data, "No qr_code in response"
        assert "id" in data, "No id in response"
        assert "name" in data, "No name in response"
        
        # Verify QR format
        qr_code = data["qr_code"]
        assert qr_code.startswith("IRONFORGE-MEMBER-"), f"QR code doesn't have correct format: {qr_code}"
        print(f"✓ Generated QR: {qr_code} for {data['name']}")
        
        return qr_code
    
    def test_generated_qr_can_checkin(self):
        """Test that a freshly generated QR code can be used for check-in"""
        # Generate a new QR code
        unique_name = f"TestUser_{uuid.uuid4().hex[:6]}"
        gen_response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": unique_name
        })
        assert gen_response.status_code == 200
        generated_qr = gen_response.json()["qr_code"]
        
        # Use the generated QR for check-in
        checkin_response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": generated_qr, "attendance_type": "member"},
            headers=self.headers
        )
        
        assert checkin_response.status_code == 200, f"Check-in failed: {checkin_response.text}"
        data = checkin_response.json()
        assert data["member_name"] == unique_name
        print(f"✓ Successfully checked in with generated QR: {generated_qr}")
        
        # Store attendance ID for cleanup/checkout test
        return data["id"]


class TestAttendanceCheckout:
    """Test attendance checkout"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Get auth token for tests"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "username": "Arun",
            "password": "arun@1234"
        })
        self.token = response.json().get("token")
        self.headers = {"Authorization": f"Bearer {self.token}"}
    
    def test_checkout(self):
        """Test POST /api/attendance/checkout/{id} checks out a person"""
        # First create a new QR and check-in
        unique_name = f"CheckoutTest_{uuid.uuid4().hex[:6]}"
        gen_response = requests.post(f"{BASE_URL}/api/public/generate-qr", json={
            "name": unique_name
        })
        generated_qr = gen_response.json()["qr_code"]
        
        checkin_response = requests.post(
            f"{BASE_URL}/api/attendance/checkin",
            json={"qr_code": generated_qr, "attendance_type": "member"},
            headers=self.headers
        )
        attendance_id = checkin_response.json()["id"]
        
        # Now checkout
        checkout_response = requests.post(
            f"{BASE_URL}/api/attendance/checkout/{attendance_id}",
            headers=self.headers
        )
        
        assert checkout_response.status_code == 200, f"Checkout failed: {checkout_response.text}"
        data = checkout_response.json()
        assert data.get("check_out"), "check_out time not set"
        print(f"✓ Successfully checked out, check_out time: {data['check_out']}")


class TestAttendanceRetrieval:
    """Test attendance retrieval endpoints"""
    
    def test_get_attendance_records(self):
        """Test GET /api/attendance returns attendance records"""
        response = requests.get(f"{BASE_URL}/api/attendance")
        assert response.status_code == 200, f"Failed to get attendance: {response.text}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ Retrieved {len(data)} attendance records")
        
        # Verify record structure if there are records
        if len(data) > 0:
            record = data[0]
            assert "member_name" in record
            assert "check_in" in record
            assert "date" in record
            print(f"  Sample record: {record.get('member_name')} on {record.get('date')}")
    
    def test_get_today_stats(self):
        """Test GET /api/attendance/today/count returns today's stats"""
        response = requests.get(f"{BASE_URL}/api/attendance/today/count")
        assert response.status_code == 200, f"Failed to get stats: {response.text}"
        data = response.json()
        
        # Verify expected fields
        assert "date" in data
        assert "member_checkins" in data
        assert "trainer_checkins" in data
        assert "members_in_gym" in data
        assert "trainers_in_gym" in data
        
        print(f"✓ Today's stats: {data}")


class TestMembersAndTrainers:
    """Test members and trainers retrieval"""
    
    def test_get_members_with_qr_format(self):
        """Test GET /api/members returns members with qr_code in IRONFORGE-MEMBER-XXXX format"""
        response = requests.get(f"{BASE_URL}/api/members")
        assert response.status_code == 200, f"Failed to get members: {response.text}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        assert len(data) > 0, "No members found"
        
        # Check that members have IRONFORGE-MEMBER format QR codes
        ironforge_count = 0
        for member in data:
            assert "qr_code" in member, f"Member {member.get('name')} missing qr_code field"
            qr = member.get("qr_code", "")
            if qr.startswith("IRONFORGE-MEMBER-"):
                ironforge_count += 1
        
        print(f"✓ Retrieved {len(data)} members, {ironforge_count} have IRONFORGE-MEMBER format QR codes")
        # Most members should have the correct format after re-seeding
        assert ironforge_count > 0, "No members with IRONFORGE-MEMBER format QR codes"
    
    def test_get_trainers(self):
        """Test GET /api/trainers returns trainers"""
        response = requests.get(f"{BASE_URL}/api/trainers")
        assert response.status_code == 200, f"Failed to get trainers: {response.text}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ Retrieved {len(data)} trainers")
        
        if len(data) > 0:
            trainer = data[0]
            assert "name" in trainer
            assert "qr_code" in trainer
            print(f"  Sample trainer: {trainer.get('name')} with QR: {trainer.get('qr_code')}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
