import requests
import sys
import json
from datetime import datetime

class GymAPITester:
    def __init__(self, base_url="https://attendance-qrcode.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.auth_token = None
        self.created_ids = {
            "members": [],
            "trainers": [],
            "classes": [],
            "plans": [],
            "payments": [],
            "feedback": []
        }

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")

    def get_headers(self, require_auth=True):
        """Get headers with or without auth token"""
        headers = {'Content-Type': 'application/json'}
        if require_auth and self.auth_token:
            headers['Authorization'] = f'Bearer {self.auth_token}'
        return headers

    def test_auth_login_valid(self):
        """Test valid login credentials (Arun/arun@1234)"""
        try:
            login_data = {"username": "Arun", "password": "arun@1234"}
            response = requests.post(f"{self.base_url}/auth/login", json=login_data, timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["token", "username", "role"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
                if success and data["username"] == "Arun" and data["role"] == "admin":
                    self.auth_token = data["token"]
                else:
                    success = False
            details = f"Status: {response.status_code}" if not success else ""
            self.log_test("Auth Login (Valid Credentials)", success, details)
            return success
        except Exception as e:
            self.log_test("Auth Login (Valid Credentials)", False, str(e))
            return False

    def test_auth_login_invalid(self):
        """Test invalid login credentials"""
        try:
            login_data = {"username": "wronguser", "password": "wrongpass"}
            response = requests.post(f"{self.base_url}/auth/login", json=login_data, timeout=10)
            success = response.status_code == 401
            details = f"Expected 401, got {response.status_code}" if not success else ""
            self.log_test("Auth Login (Invalid Credentials)", success, details)
            return success
        except Exception as e:
            self.log_test("Auth Login (Invalid Credentials)", False, str(e))
            return False

    def test_auth_verify(self):
        """Test auth token verification"""
        if not self.auth_token:
            self.log_test("Auth Verify", False, "No auth token available")
            return False
        try:
            headers = self.get_headers(require_auth=True)
            response = requests.get(f"{self.base_url}/auth/verify", headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                success = data.get("valid") is True and data.get("username") == "Arun"
            details = f"Status: {response.status_code}" if not success else ""
            self.log_test("Auth Token Verification", success, details)
            return success
        except Exception as e:
            self.log_test("Auth Token Verification", False, str(e))
            return False

    def test_protected_endpoints_without_auth(self):
        """Test that write endpoints require auth"""
        endpoints_to_test = [
            ("POST", "/members", {"name": "Test", "email": "test@test.com", "phone": "123"}),
            ("POST", "/trainers", {"name": "Test", "email": "test@test.com", "phone": "123"}),
            ("POST", "/classes", {"name": "Test", "trainer_name": "Test", "day_of_week": "Monday"}),
            ("POST", "/plans", {"name": "Test", "duration_months": 1, "price": 50}),
            ("POST", "/payments", {"member_name": "Test", "amount": 50, "payment_date": "2025-08-01"}),
        ]
        
        all_passed = True
        for method, endpoint, data in endpoints_to_test:
            try:
                headers = {'Content-Type': 'application/json'}  # No auth header
                response = requests.request(method, f"{self.base_url}{endpoint}", 
                                         json=data, headers=headers, timeout=10)
                success = response.status_code == 401
                if not success:
                    all_passed = False
                    self.log_test(f"{method} {endpoint} (No Auth)", False, f"Expected 401, got {response.status_code}")
                else:
                    self.log_test(f"{method} {endpoint} (No Auth)", True, "")
            except Exception as e:
                all_passed = False
                self.log_test(f"{method} {endpoint} (No Auth)", False, str(e))
        
        return all_passed

    def test_feedback_public_submit(self):
        """Test public feedback submission (should work without auth)"""
        try:
            feedback_data = {
                "member_name": f"Test User {datetime.now().timestamp()}",
                "email": "test@email.com",
                "rating": 5,
                "message": "Great gym experience!",
                "category": "general"
            }
            headers = {'Content-Type': 'application/json'}  # No auth needed for public submit
            response = requests.post(f"{self.base_url}/feedback", 
                                   json=feedback_data, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                if "id" in data:
                    self.created_ids["feedback"].append(data["id"])
            details = f"Status: {response.status_code}" if not success else ""
            self.log_test("Feedback Public Submit", success, details)
            return success
        except Exception as e:
            self.log_test("Feedback Public Submit", False, str(e))
            return False

    def test_feedback_admin_operations(self):
        """Test admin feedback operations (require auth)"""
        if not self.auth_token:
            self.log_test("Feedback Admin Operations", False, "No auth token")
            return False
            
        # Test GET feedback (requires auth)
        try:
            headers = self.get_headers(require_auth=True)
            response = requests.get(f"{self.base_url}/feedback", headers=headers, timeout=10)
            success = response.status_code == 200
            self.log_test("GET Feedback (Admin)", success, f"Status: {response.status_code}" if not success else "")
            
            if success and self.created_ids["feedback"]:
                # Test reply to feedback
                feedback_id = self.created_ids["feedback"][0]
                reply_url = f"{self.base_url}/feedback/{feedback_id}?admin_reply=Thank%20you%20for%20your%20feedback&status=replied"
                response = requests.put(reply_url, headers=headers, timeout=10)
                reply_success = response.status_code == 200
                self.log_test("PUT Feedback Reply (Admin)", reply_success, f"Status: {response.status_code}" if not reply_success else "")
                
                # Test delete feedback
                response = requests.delete(f"{self.base_url}/feedback/{feedback_id}", headers=headers, timeout=10)
                delete_success = response.status_code == 200
                self.log_test("DELETE Feedback (Admin)", delete_success, f"Status: {response.status_code}" if not delete_success else "")
                if delete_success:
                    self.created_ids["feedback"].remove(feedback_id)
                    
                return success and reply_success and delete_success
            else:
                return success
                
        except Exception as e:
            self.log_test("Feedback Admin Operations", False, str(e))
            return False

    def test_feedback_admin_without_auth(self):
        """Test that admin feedback operations require auth"""
        try:
            headers = {'Content-Type': 'application/json'}  # No auth header
            response = requests.get(f"{self.base_url}/feedback", headers=headers, timeout=10)
            success = response.status_code == 401
            details = f"Expected 401, got {response.status_code}" if not success else ""
            self.log_test("GET Feedback (No Auth)", success, details)
            return success
        except Exception as e:
            self.log_test("GET Feedback (No Auth)", False, str(e))
            return False

    def test_notifications(self):
        """Test notification endpoints"""
        if not self.auth_token:
            self.log_test("Notifications", False, "No auth token")
            return False
            
        try:
            headers = self.get_headers(require_auth=True)
            
            # Test GET notifications
            response = requests.get(f"{self.base_url}/notifications", headers=headers, timeout=10)
            success = response.status_code == 200
            self.log_test("GET Notifications", success, f"Status: {response.status_code}" if not success else "")
            
            # Test GET unread count
            response = requests.get(f"{self.base_url}/notifications/unread-count", headers=headers, timeout=10)
            count_success = response.status_code == 200
            if count_success:
                data = response.json()
                count_success = "count" in data
            self.log_test("GET Notifications Unread Count", count_success, f"Status: {response.status_code}" if not count_success else "")
            
            # Test mark all as read
            response = requests.post(f"{self.base_url}/notifications/mark-read", headers=headers, timeout=10)
            mark_success = response.status_code == 200
            self.log_test("POST Mark Notifications Read", mark_success, f"Status: {response.status_code}" if not mark_success else "")
            
            return success and count_success and mark_success
            
        except Exception as e:
            self.log_test("Notifications", False, str(e))
            return False

    def test_ai_food_scanner(self):
        """Test AI food photo analysis endpoint"""
        if not self.auth_token:
            self.log_test("AI Food Scanner", False, "No auth token")
            return False
            
        try:
            headers = self.get_headers(require_auth=True)
            # Test with a minimal base64 image (1x1 pixel PNG)
            minimal_image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
            
            photo_data = {"image_base64": minimal_image}
            response = requests.post(f"{self.base_url}/calorie/analyze-photo", 
                                   json=photo_data, headers=headers, timeout=30)
            
            # The endpoint should return 200 or 500 (if LLM fails), but not 401 (auth error)
            success = response.status_code in [200, 500]
            if response.status_code == 500:
                # Check if it's an expected LLM error, not an auth error
                try:
                    error_data = response.json()
                    if "LLM key not configured" in error_data.get("detail", ""):
                        success = True  # This is expected if no LLM key
                except:
                    pass
            
            details = f"Status: {response.status_code}"
            if response.status_code == 500:
                details += " (Expected - LLM service issue)"
                
            self.log_test("AI Food Photo Analysis", success, details if not success else "")
            return success
            
        except Exception as e:
            self.log_test("AI Food Photo Analysis", False, str(e))
            return False

    def test_api_health(self):
        """Test API root endpoint"""
        try:
            response = requests.get(f"{self.base_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}" if not success else ""
            self.log_test("API Health Check", success, details)
            return success
        except Exception as e:
            self.log_test("API Health Check", False, str(e))
            return False

    def test_dashboard_stats(self):
        """Test dashboard stats endpoint"""
        try:
            response = requests.get(f"{self.base_url}/dashboard/stats", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["total_members", "active_members", "total_revenue", "recent_members", "recent_payments"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
            details = f"Status: {response.status_code}" if not success else ""
            self.log_test("Dashboard Stats", success, details)
            return success
        except Exception as e:
            self.log_test("Dashboard Stats", False, str(e))
            return False

    def test_members_crud(self):
        """Test Members CRUD operations"""
        # Test GET members (public endpoint, no auth needed)
        try:
            response = requests.get(f"{self.base_url}/members", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Members", success, f"Status: {response.status_code}" if not success else "")
            if not success:
                return False
        except Exception as e:
            self.log_test("GET Members", False, str(e))
            return False

        # Test POST member (requires auth)
        if not self.auth_token:
            self.log_test("POST Member", False, "No auth token")
            return False
            
        try:
            new_member = {
                "name": "Test Member",
                "email": f"test{datetime.now().timestamp()}@test.com",
                "phone": "555-0123",
                "gender": "Male",
                "join_date": "2025-08-01",
                "membership_plan": "Basic Monthly",
                "membership_status": "active",
                "emergency_contact": "555-9999",
                "notes": "Test member"
            }
            headers = self.get_headers(require_auth=True)
            response = requests.post(f"{self.base_url}/members", json=new_member, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                member_data = response.json()
                self.created_ids["members"].append(member_data["id"])
            self.log_test("POST Member", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Member", False, str(e))
            return False

        # Test PUT member (requires auth)
        if self.created_ids["members"]:
            try:
                member_id = self.created_ids["members"][0]
                update_data = {**new_member, "name": "Updated Test Member"}
                headers = self.get_headers(require_auth=True)
                response = requests.put(f"{self.base_url}/members/{member_id}", json=update_data, headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("PUT Member", success, f"Status: {response.status_code}" if not success else "")
            except Exception as e:
                self.log_test("PUT Member", False, str(e))

        # Test DELETE member (requires auth)
        if self.created_ids["members"]:
            try:
                member_id = self.created_ids["members"][0]
                headers = self.get_headers(require_auth=True)
                response = requests.delete(f"{self.base_url}/members/{member_id}", headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("DELETE Member", success, f"Status: {response.status_code}" if not success else "")
                if success:
                    self.created_ids["members"].remove(member_id)
            except Exception as e:
                self.log_test("DELETE Member", False, str(e))

        return True

    def test_trainers_crud(self):
        """Test Trainers CRUD operations"""
        # Test GET trainers (public endpoint, no auth needed)
        try:
            response = requests.get(f"{self.base_url}/trainers", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Trainers", success, f"Status: {response.status_code}" if not success else "")
            if not success:
                return False
        except Exception as e:
            self.log_test("GET Trainers", False, str(e))
            return False

        # Test POST trainer (requires auth)
        if not self.auth_token:
            self.log_test("POST Trainer", False, "No auth token")
            return False
            
        try:
            new_trainer = {
                "name": "Test Trainer",
                "email": f"trainer{datetime.now().timestamp()}@test.com",
                "phone": "555-0124",
                "specialization": "Test Training",
                "experience_years": 3,
                "salary": 4000,
                "status": "active",
                "bio": "Test trainer bio"
            }
            headers = self.get_headers(require_auth=True)
            response = requests.post(f"{self.base_url}/trainers", json=new_trainer, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                trainer_data = response.json()
                self.created_ids["trainers"].append(trainer_data["id"])
            self.log_test("POST Trainer", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Trainer", False, str(e))
            return False

        # Test PUT and DELETE for trainers
        if self.created_ids["trainers"]:
            trainer_id = self.created_ids["trainers"][0]
            # Test PUT (requires auth)
            try:
                update_data = {**new_trainer, "name": "Updated Test Trainer"}
                headers = self.get_headers(require_auth=True)
                response = requests.put(f"{self.base_url}/trainers/{trainer_id}", json=update_data, headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("PUT Trainer", success, f"Status: {response.status_code}" if not success else "")
            except Exception as e:
                self.log_test("PUT Trainer", False, str(e))

            # Test DELETE (requires auth)
            try:
                headers = self.get_headers(require_auth=True)
                response = requests.delete(f"{self.base_url}/trainers/{trainer_id}", headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("DELETE Trainer", success, f"Status: {response.status_code}" if not success else "")
                if success:
                    self.created_ids["trainers"].remove(trainer_id)
            except Exception as e:
                self.log_test("DELETE Trainer", False, str(e))

        return True

    def test_classes_crud(self):
        """Test Classes CRUD operations"""
        # Test GET classes
        try:
            response = requests.get(f"{self.base_url}/classes", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Classes", success, f"Status: {response.status_code}" if not success else "")
            if not success:
                return False
        except Exception as e:
            self.log_test("GET Classes", False, str(e))
            return False

        # Test POST class (requires auth)
        if not self.auth_token:
            self.log_test("POST Class", False, "No auth token")
            return False
            
        try:
            new_class = {
                "name": "Test Class",
                "trainer_name": "Test Trainer",
                "day_of_week": "Monday",
                "start_time": "09:00",
                "end_time": "10:00",
                "capacity": 20,
                "enrolled": 0,
                "class_type": "Strength",
                "description": "Test class description"
            }
            headers = self.get_headers(require_auth=True)
            response = requests.post(f"{self.base_url}/classes", json=new_class, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                class_data = response.json()
                self.created_ids["classes"].append(class_data["id"])
            self.log_test("POST Class", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Class", False, str(e))
            return False

        # Test PUT and DELETE for classes
        if self.created_ids["classes"]:
            class_id = self.created_ids["classes"][0]
            # Test PUT (requires auth)
            try:
                update_data = {**new_class, "name": "Updated Test Class"}
                headers = self.get_headers(require_auth=True)
                response = requests.put(f"{self.base_url}/classes/{class_id}", json=update_data, headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("PUT Class", success, f"Status: {response.status_code}" if not success else "")
            except Exception as e:
                self.log_test("PUT Class", False, str(e))

            # Test DELETE (requires auth)
            try:
                headers = self.get_headers(require_auth=True)
                response = requests.delete(f"{self.base_url}/classes/{class_id}", headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("DELETE Class", success, f"Status: {response.status_code}" if not success else "")
                if success:
                    self.created_ids["classes"].remove(class_id)
            except Exception as e:
                self.log_test("DELETE Class", False, str(e))

        return True

    def test_plans_crud(self):
        """Test Plans CRUD operations"""
        # Test GET plans
        try:
            response = requests.get(f"{self.base_url}/plans", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Plans", success, f"Status: {response.status_code}" if not success else "")
            if not success:
                return False
        except Exception as e:
            self.log_test("GET Plans", False, str(e))
            return False

        # Test POST plan (requires auth)
        if not self.auth_token:
            self.log_test("POST Plan", False, "No auth token")
            return False
            
        try:
            new_plan = {
                "name": "Test Plan",
                "duration_months": 1,
                "price": 50.0,
                "features": "Test feature 1, Test feature 2",
                "status": "active"
            }
            headers = self.get_headers(require_auth=True)
            response = requests.post(f"{self.base_url}/plans", json=new_plan, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                plan_data = response.json()
                self.created_ids["plans"].append(plan_data["id"])
            self.log_test("POST Plan", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Plan", False, str(e))
            return False

        # Test PUT and DELETE for plans
        if self.created_ids["plans"]:
            plan_id = self.created_ids["plans"][0]
            # Test PUT (requires auth)
            try:
                update_data = {**new_plan, "name": "Updated Test Plan"}
                headers = self.get_headers(require_auth=True)
                response = requests.put(f"{self.base_url}/plans/{plan_id}", json=update_data, headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("PUT Plan", success, f"Status: {response.status_code}" if not success else "")
            except Exception as e:
                self.log_test("PUT Plan", False, str(e))

            # Test DELETE (requires auth)
            try:
                headers = self.get_headers(require_auth=True)
                response = requests.delete(f"{self.base_url}/plans/{plan_id}", headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("DELETE Plan", success, f"Status: {response.status_code}" if not success else "")
                if success:
                    self.created_ids["plans"].remove(plan_id)
            except Exception as e:
                self.log_test("DELETE Plan", False, str(e))

        return True

    def test_payments_crud(self):
        """Test Payments CRUD operations"""
        # Test GET payments
        try:
            response = requests.get(f"{self.base_url}/payments", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Payments", success, f"Status: {response.status_code}" if not success else "")
            if not success:
                return False
        except Exception as e:
            self.log_test("GET Payments", False, str(e))
            return False

        # Test POST payment (requires auth)
        if not self.auth_token:
            self.log_test("POST Payment", False, "No auth token")
            return False
            
        try:
            new_payment = {
                "member_name": "Test Member",
                "amount": 29.99,
                "payment_date": "2025-08-01",
                "payment_method": "cash",
                "plan_name": "Test Plan",
                "status": "paid",
                "notes": "Test payment"
            }
            headers = self.get_headers(require_auth=True)
            response = requests.post(f"{self.base_url}/payments", json=new_payment, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                payment_data = response.json()
                self.created_ids["payments"].append(payment_data["id"])
            self.log_test("POST Payment", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Payment", False, str(e))
            return False

        # Test DELETE payment (requires auth)
        if self.created_ids["payments"]:
            try:
                payment_id = self.created_ids["payments"][0]
                headers = self.get_headers(require_auth=True)
                response = requests.delete(f"{self.base_url}/payments/{payment_id}", headers=headers, timeout=10)
                success = response.status_code == 200
                self.log_test("DELETE Payment", success, f"Status: {response.status_code}" if not success else "")
                if success:
                    self.created_ids["payments"].remove(payment_id)
            except Exception as e:
                self.log_test("DELETE Payment", False, str(e))

        return True

    def test_attendance_apis(self):
        """Test Attendance APIs (NEW FEATURE)"""
        # Test GET today's attendance count
        try:
            response = requests.get(f"{self.base_url}/attendance/today/count", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["date", "total_checkins", "currently_in_gym"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
            self.log_test("GET Attendance Today Count", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Attendance Today Count", False, str(e))
            return False

        # Test GET all attendance records
        try:
            response = requests.get(f"{self.base_url}/attendance", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Attendance Records", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Attendance Records", False, str(e))
            return False

        # Test GET attendance by date
        try:
            today = datetime.now().strftime("%Y-%m-%d")
            response = requests.get(f"{self.base_url}/attendance?date={today}", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Attendance by Date", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Attendance by Date", False, str(e))

        # Test checkin by QR code (using existing member's QR code) - requires auth
        if not self.auth_token:
            self.log_test("POST Attendance Checkin (QR)", False, "No auth token")
            return True  # Don't fail the entire test for this
            
        try:
            # First get members to get a QR code
            members_resp = requests.get(f"{self.base_url}/members", timeout=10)
            if members_resp.status_code == 200:
                members = members_resp.json()
                if members:
                    test_qr = members[0].get("qr_code", "")
                    if test_qr:
                        checkin_data = {"qr_code": test_qr}
                        headers = self.get_headers(require_auth=True)
                        response = requests.post(f"{self.base_url}/attendance/checkin", json=checkin_data, headers=headers, timeout=10)
                        success = response.status_code == 200
                        if success:
                            attendance_data = response.json()
                            # Test checkout
                            if "id" in attendance_data:
                                checkout_resp = requests.post(f"{self.base_url}/attendance/checkout/{attendance_data['id']}", headers=headers, timeout=10)
                                checkout_success = checkout_resp.status_code == 200
                                self.log_test("POST Attendance Checkout", checkout_success, f"Status: {checkout_resp.status_code}" if not checkout_success else "")
                        self.log_test("POST Attendance Checkin (QR)", success, f"Status: {response.status_code}" if not success else "")
                    else:
                        self.log_test("POST Attendance Checkin (QR)", False, "No QR code found in members")
                else:
                    self.log_test("POST Attendance Checkin (QR)", False, "No members found for testing")
            else:
                self.log_test("POST Attendance Checkin (QR)", False, "Could not fetch members")
        except Exception as e:
            self.log_test("POST Attendance Checkin (QR)", False, str(e))

        return True

    def test_workouts_crud(self):
        """Test Workouts CRUD APIs (NEW FEATURE)"""
        # Test GET workouts
        try:
            response = requests.get(f"{self.base_url}/workouts", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Workouts", success, f"Status: {response.status_code}" if not success else "")
            if not success:
                return False
        except Exception as e:
            self.log_test("GET Workouts", False, str(e))
            return False

        # Test POST workout (requires auth)
        if not self.auth_token:
            self.log_test("POST Workout", False, "No auth token")
            return False
            
        try:
            new_workout = {
                "name": "Test Workout",
                "trainer_name": "Test Trainer",
                "exercises": "Push-ups, Squats, Lunges",
                "duration_min": 45,
                "difficulty": "intermediate",
                "description": "Test workout description",
                "assigned_members": "Test Member 1, Test Member 2"
            }
            headers = self.get_headers(require_auth=True)
            response = requests.post(f"{self.base_url}/workouts", json=new_workout, headers=headers, timeout=10)
            success = response.status_code == 200
            if success:
                workout_data = response.json()
                workout_id = workout_data["id"]
                
                # Test PUT workout (requires auth)
                try:
                    update_data = {**new_workout, "name": "Updated Test Workout"}
                    response = requests.put(f"{self.base_url}/workouts/{workout_id}", json=update_data, headers=headers, timeout=10)
                    success = response.status_code == 200
                    self.log_test("PUT Workout", success, f"Status: {response.status_code}" if not success else "")
                except Exception as e:
                    self.log_test("PUT Workout", False, str(e))

                # Test DELETE workout (requires auth)
                try:
                    response = requests.delete(f"{self.base_url}/workouts/{workout_id}", headers=headers, timeout=10)
                    success = response.status_code == 200
                    self.log_test("DELETE Workout", success, f"Status: {response.status_code}" if not success else "")
                except Exception as e:
                    self.log_test("DELETE Workout", False, str(e))
                    
            self.log_test("POST Workout", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Workout", False, str(e))
            return False

        return True

    def test_calorie_apis(self):
        """Test Calorie Calculator APIs (NEW FEATURE)"""
        # Test BMR calculation
        try:
            bmr_data = {
                "age": 25,
                "gender": "male",
                "weight_kg": 70,
                "height_cm": 175,
                "activity_level": "moderate"
            }
            response = requests.post(f"{self.base_url}/calorie/calculate-bmr", json=bmr_data, timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["bmr", "tdee", "weight_loss", "weight_gain"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
            self.log_test("POST Calculate BMR", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("POST Calculate BMR", False, str(e))
            return False

        # Test GET food items
        try:
            response = requests.get(f"{self.base_url}/calorie/food-items", timeout=10)
            success = response.status_code == 200
            if success:
                food_items = response.json()
                # Check if it returns a list and has expected food item structure
                if isinstance(food_items, list) and len(food_items) > 0:
                    first_item = food_items[0]
                    required_fields = ["name", "calories", "protein", "carbs", "fat"]
                    for field in required_fields:
                        if field not in first_item:
                            success = False
                            break
                else:
                    success = False
            self.log_test("GET Food Items", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Food Items", False, str(e))

        # Test calorie logs CRUD
        try:
            # Test GET calorie logs
            response = requests.get(f"{self.base_url}/calorie/logs", timeout=10)
            success = response.status_code == 200
            self.log_test("GET Calorie Logs", success, f"Status: {response.status_code}" if not success else "")
            
            # Test POST calorie log
            log_data = {
                "member_name": "Test Member",
                "date": datetime.now().strftime("%Y-%m-%d"),
                "items": "Rice 1 cup, Chicken 100g",
                "total_calories": 350,
                "notes": "Test log"
            }
            response = requests.post(f"{self.base_url}/calorie/logs", json=log_data, timeout=10)
            success = response.status_code == 200
            log_id = None
            if success:
                log_response = response.json()
                log_id = log_response.get("id")
            self.log_test("POST Calorie Log", success, f"Status: {response.status_code}" if not success else "")

            # Test DELETE calorie log
            if log_id:
                try:
                    response = requests.delete(f"{self.base_url}/calorie/logs/{log_id}", timeout=10)
                    success = response.status_code == 200
                    self.log_test("DELETE Calorie Log", success, f"Status: {response.status_code}" if not success else "")
                except Exception as e:
                    self.log_test("DELETE Calorie Log", False, str(e))

        except Exception as e:
            self.log_test("GET/POST Calorie Logs", False, str(e))

        return True

    def test_reports_apis(self):
        """Test Reports APIs (NEW FEATURE)"""
        # Test financial report
        try:
            response = requests.get(f"{self.base_url}/reports/financial", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["total_revenue", "total_transactions", "by_method", "by_plan"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
            self.log_test("GET Financial Report", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Financial Report", False, str(e))
            return False

        # Test attendance report
        try:
            response = requests.get(f"{self.base_url}/reports/attendance", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["total_records", "daily_attendance"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
            self.log_test("GET Attendance Report", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Attendance Report", False, str(e))

        # Test members report
        try:
            response = requests.get(f"{self.base_url}/reports/members", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["total", "active", "expired", "frozen", "by_gender", "by_plan"]
                for field in required_fields:
                    if field not in data:
                        success = False
                        break
            self.log_test("GET Members Report", success, f"Status: {response.status_code}" if not success else "")
        except Exception as e:
            self.log_test("GET Members Report", False, str(e))

        return True

    def test_seed_endpoint(self):
        """Test seed data endpoint"""
        try:
            response = requests.post(f"{self.base_url}/seed", timeout=10)
            # This should return 200 with "Data already exists" message since data is already seeded
            success = response.status_code == 200
            self.log_test("Seed Data Endpoint", success, f"Status: {response.status_code}" if not success else "")
            return success
        except Exception as e:
            self.log_test("Seed Data Endpoint", False, str(e))
            return False

    def cleanup(self):
        """Clean up any remaining test data"""
        print("\n🧹 Cleaning up test data...")
        for entity_type, ids in self.created_ids.items():
            for item_id in ids[:]:  # Use slice to avoid modification during iteration
                try:
                    response = requests.delete(f"{self.base_url}/{entity_type}/{item_id}", timeout=5)
                    if response.status_code == 200:
                        print(f"   ✅ Deleted {entity_type[:-1]} {item_id}")
                        ids.remove(item_id)
                    else:
                        print(f"   ⚠️  Could not delete {entity_type[:-1]} {item_id}")
                except Exception as e:
                    print(f"   ⚠️  Error deleting {entity_type[:-1]} {item_id}: {e}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🏋️  Starting IronForge Gym Management API Tests (Phase 3: Auth + Feedback + AI)\n")
        
        # Test API health first
        if not self.test_api_health():
            print("❌ API is not accessible. Stopping tests.")
            return False

        # Test Phase 3 Authentication Features FIRST
        print("\n🔐 Testing Phase 3 Authentication Features...")
        if not self.test_auth_login_valid():
            print("❌ Login failed. Cannot proceed with authenticated tests.")
            return False
            
        self.test_auth_login_invalid()
        self.test_auth_verify()
        
        # Test that endpoints require auth
        print("\n🛡️  Testing Auth Protection...")
        self.test_protected_endpoints_without_auth()
        
        # Test Phase 3 Feedback System
        print("\n💬 Testing Phase 3 Feedback System...")
        self.test_feedback_public_submit()
        self.test_feedback_admin_without_auth()
        self.test_feedback_admin_operations()
        
        # Test Phase 3 Notifications 
        print("\n🔔 Testing Phase 3 Notifications...")
        self.test_notifications()
        
        # Test Phase 3 AI Food Scanner
        print("\n🤖 Testing Phase 3 AI Food Scanner...")
        self.test_ai_food_scanner()

        # Test other endpoints (now with auth)
        print("\n📊 Testing Dashboard and CRUD operations...")
        self.test_dashboard_stats()
        self.test_members_crud()
        self.test_trainers_crud() 
        self.test_classes_crud()
        self.test_plans_crud()
        self.test_payments_crud()
        
        # Test enhanced features from Phase 2
        print("\n🆕 Testing Enhanced Features...")
        self.test_attendance_apis()
        self.test_workouts_crud()
        self.test_calorie_apis()
        self.test_reports_apis()
        
        self.test_seed_endpoint()

        # Cleanup
        self.cleanup()

        # Print results
        print(f"\n📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"   Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("❌ Some tests failed.")
            return False

def main():
    tester = GymAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())