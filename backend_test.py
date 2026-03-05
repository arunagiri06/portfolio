import requests
import sys
from datetime import datetime
import json

class GymAPITester:
    def __init__(self, base_url="https://attendance-qrcode.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failures = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        req_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            req_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            req_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=req_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=req_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=req_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=req_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json() if response.content else {}
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failures.append(f"{name}: Expected {expected_status}, got {response.status_code}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failures.append(f"{name}: {str(e)}")
            return False, {}

    def test_login(self):
        """Test login with admin credentials"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"username": "Arun", "password": "arun@1234"}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:50]}...")
            return True
        return False

    def test_public_endpoints(self):
        """Test public endpoints that don't need auth"""
        print("\n📖 Testing Public Endpoints...")
        
        # Public workouts
        self.run_test("Public Workouts", "GET", "public/workouts", 200)
        
        # Public classes
        self.run_test("Public Classes", "GET", "public/classes", 200)
        
        # Public plans
        self.run_test("Public Plans", "GET", "public/plans", 200)
        
        # BMR Calculator
        bmr_data = {
            "age": 25,
            "gender": "male", 
            "weight_kg": 70,
            "height_cm": 170,
            "activity_level": "moderate"
        }
        self.run_test("BMR Calculator", "POST", "calorie/calculate-bmr", 200, data=bmr_data)
        
        # Food items
        self.run_test("Food Items", "GET", "calorie/food-items", 200)
        
        # Submit feedback (public)
        feedback_data = {
            "member_name": "Test User",
            "email": "test@email.com",
            "rating": 5,
            "message": "Great gym!",
            "category": "general"
        }
        self.run_test("Submit Public Feedback", "POST", "feedback", 200, data=feedback_data)

    def test_attendance_apis(self):
        """Test attendance functionality"""
        print("\n👥 Testing Attendance APIs...")
        
        # Get today's count
        self.run_test("Today's Attendance Count", "GET", "attendance/today/count", 200)
        
        # Get member attendance
        self.run_test("Member Attendance", "GET", "attendance?attendance_type=member", 200)
        
        # Get trainer attendance  
        self.run_test("Trainer Attendance", "GET", "attendance?attendance_type=trainer", 200)
        
        # Test check-in for member (this might fail if member doesn't exist, that's ok)
        checkin_data = {
            "qr_code": "AJ001MEM",
            "attendance_type": "member"
        }
        success, response = self.run_test("Member Check-in", "POST", "attendance/checkin", 200, data=checkin_data)
        
        # Test trainer check-in
        trainer_checkin = {
            "qr_code": "TR001MST", 
            "attendance_type": "trainer"
        }
        self.run_test("Trainer Check-in", "POST", "attendance/checkin", 200, data=trainer_checkin)

    def test_qr_registry(self):
        """Test QR registry functionality"""
        print("\n🔲 Testing QR Registry APIs...")
        
        # Get QR registry
        self.run_test("Get QR Registry", "GET", "qr-registry", 200)
        
        # Create single QR
        qr_data = {
            "name": "Test Person",
            "entry_type": "member"
        }
        success, response = self.run_test("Create Single QR", "POST", "qr-registry", 200, data=qr_data)
        created_id = response.get('id') if success else None
        
        # Bulk create QR
        bulk_data = {
            "names": "Test Member 1\nTest Member 2\nTest Member 3",
            "entry_type": "member"
        }
        self.run_test("Bulk Create QR", "POST", "qr-registry/bulk", 200, data=bulk_data)
        
        # Update QR (if we created one)
        if created_id:
            update_data = {
                "name": "Updated Test Person",
                "entry_type": "trainer"
            }
            self.run_test("Update QR Entry", "PUT", f"qr-registry/{created_id}", 200, data=update_data)
            
            # Delete QR
            self.run_test("Delete QR Entry", "DELETE", f"qr-registry/{created_id}", 200)

    def test_feedback_reporting(self):
        """Test feedback reporting"""
        print("\n📊 Testing Feedback Reporting...")
        
        # Get feedback reports
        self.run_test("Feedback Report", "GET", "reports/feedback", 200)
        
        # Get all feedback (admin only)
        self.run_test("Get All Feedback", "GET", "feedback", 200)

    def test_dashboard_stats(self):
        """Test dashboard and stats endpoints"""
        print("\n📈 Testing Dashboard & Stats...")
        
        self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)
        self.run_test("Members List", "GET", "members", 200)
        self.run_test("Trainers List", "GET", "trainers", 200)
        self.run_test("Classes List", "GET", "classes", 200)
        self.run_test("Plans List", "GET", "plans", 200)

    def test_seed_data(self):
        """Test seed data creation (if needed)"""
        print("\n🌱 Testing Seed Data...")
        self.run_test("Seed Data", "POST", "seed", 200)

def main():
    print("🚀 Starting Gym Management API Tests...")
    print("=" * 60)
    
    tester = GymAPITester()
    
    # Test public endpoints first (no auth needed)
    tester.test_public_endpoints()
    
    # Test login
    if not tester.test_login():
        print("❌ Login failed, cannot test protected endpoints")
        print(f"\n📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
        if tester.failures:
            print("\n❌ Failures:")
            for failure in tester.failures:
                print(f"  - {failure}")
        return 1
    
    # Test seed data creation
    tester.test_seed_data()
    
    # Test protected endpoints
    tester.test_attendance_apis()
    tester.test_qr_registry()
    tester.test_feedback_reporting() 
    tester.test_dashboard_stats()
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    if tester.failures:
        print("\n❌ Test Failures:")
        for failure in tester.failures:
            print(f"  - {failure}")
    
    if success_rate >= 80:
        print("✅ Overall API health: GOOD")
        return 0
    else:
        print("⚠️ Overall API health: NEEDS ATTENTION")
        return 1

if __name__ == "__main__":
    sys.exit(main())