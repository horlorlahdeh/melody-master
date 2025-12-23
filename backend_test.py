import requests
import sys
import json
from datetime import datetime

class VocalTrainingAPITester:
    def __init__(self, base_url="https://melody-master-46.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                print(f"   Status: {response.status_code} ✅")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                print(f"   Status: {response.status_code} ❌ (Expected {expected_status})")
                print(f"   Response: {response.text[:200]}...")

            self.log_test(name, success, f"Status {response.status_code}, Expected {expected_status}")
            return success, response.json() if success and response.text else {}

        except Exception as e:
            error_msg = f"Request failed: {str(e)}"
            print(f"   Error: {error_msg}")
            self.log_test(name, False, error_msg)
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_init_levels(self):
        """Test level initialization"""
        return self.run_test("Initialize Levels", "POST", "init-levels", 200)

    def test_get_all_levels(self):
        """Test getting all levels"""
        return self.run_test("Get All Levels", "GET", "levels", 200)

    def test_get_specific_level(self, level_number=1):
        """Test getting a specific level"""
        return self.run_test(f"Get Level {level_number}", "GET", f"levels/{level_number}", 200)

    def test_create_level(self):
        """Test creating a new level"""
        test_level = {
            "level_number": 99,
            "difficulty": "Test",
            "description": "Test level for API testing",
            "passing_score": 50,
            "target_notes": [
                {"pitch": "C4", "frequency": 261.63, "duration": 1.0}
            ],
            "obstacles": [
                {"type": "platform", "x": 100, "y": 400, "width": 80, "height": 20, "required_note": "C4", "required_frequency": 261.63}
            ]
        }
        return self.run_test("Create Level", "POST", "levels", 200, test_level)

    def test_save_progress(self):
        """Test saving player progress"""
        test_progress = {
            "user_id": f"test_user_{datetime.now().strftime('%H%M%S')}",
            "level_number": 1,
            "score": 150,
            "completed": True
        }
        return self.run_test("Save Progress", "POST", "progress", 200, test_progress)

    def test_get_user_progress(self, user_id="test_user"):
        """Test getting user progress"""
        return self.run_test("Get User Progress", "GET", f"progress/{user_id}", 200)

    def test_get_leaderboard(self):
        """Test getting leaderboard"""
        return self.run_test("Get Leaderboard", "GET", "leaderboard", 200)

    def test_invalid_endpoints(self):
        """Test invalid endpoints return proper errors"""
        success1, _ = self.run_test("Invalid Level", "GET", "levels/999", 404)
        success2, _ = self.run_test("Invalid Endpoint", "GET", "invalid", 404)
        return success1 and success2

    def run_all_tests(self):
        """Run comprehensive API test suite"""
        print("🚀 Starting Vocal Training Game API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        print("=" * 60)

        # Test API root
        self.test_root_endpoint()

        # Test level management
        self.test_init_levels()
        self.test_get_all_levels()
        self.test_get_specific_level(1)
        self.test_get_specific_level(2)
        self.test_get_specific_level(3)
        self.test_create_level()

        # Test progress tracking
        success, response = self.test_save_progress()
        if success and response.get('user_id'):
            self.test_get_user_progress(response['user_id'])

        # Test leaderboard
        self.test_get_leaderboard()

        # Test error handling
        self.test_invalid_endpoints()

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = VocalTrainingAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())