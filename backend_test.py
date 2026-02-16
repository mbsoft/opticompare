import requests
import sys
import json
from datetime import datetime

class OptimizationAPITester:
    def __init__(self, base_url="https://nextbillion-compare.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            else:
                self.log_test(name, False, f"Unsupported method: {method}")
                return False, {}

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}, Expected: {expected_status}"
            
            if not success:
                try:
                    error_response = response.json()
                    details += f", Response: {error_response}"
                except:
                    details += f", Response: {response.text[:200]}"
            
            self.log_test(name, success, details)
            
            try:
                return success, response.json() if response.text else {}
            except:
                return success, {"raw_response": response.text}

        except requests.exceptions.Timeout:
            self.log_test(name, False, "Request timeout")
            return False, {}
        except requests.exceptions.ConnectionError:
            self.log_test(name, False, "Connection error")
            return False, {}
        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "api/",
            200
        )
        return success

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Test GET status
        success1, _ = self.run_test(
            "GET Status Checks",
            "GET", 
            "api/status",
            200
        )
        
        # Test POST status
        test_data = {"client_name": f"test_client_{datetime.now().strftime('%H%M%S')}"}
        success2, response = self.run_test(
            "POST Status Check",
            "POST",
            "api/status", 
            200,
            data=test_data
        )
        
        return success1 and success2

    def test_optimization_endpoint_invalid_credentials(self):
        """Test optimization endpoint with invalid credentials"""
        # Test with missing params
        success1, _ = self.run_test(
            "Optimization Endpoint - Missing Params",
            "GET",
            "api/optimization/result",
            422  # FastAPI validation error
        )
        
        # Test with invalid credentials
        success2, _ = self.run_test(
            "Optimization Endpoint - Invalid Credentials",
            "GET",
            "api/optimization/result",
            400,  # Expected error from NextBillion API
            params={"request_id": "invalid_id", "api_key": "invalid_key"}
        )
        
        return success1 and success2

    def test_optimization_endpoint_timeout(self):
        """Test optimization endpoint with malformed request to check error handling"""
        # Test with very long request_id that might cause issues
        success, response = self.run_test(
            "Optimization Endpoint - Malformed Request", 
            "GET",
            "api/optimization/result",
            400,  # Should return error
            params={"request_id": "test_invalid_request_12345", "api_key": "test_invalid_key_67890"}
        )
        
        return success

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting OptiCompare Backend API Tests")
        print("=" * 50)
        
        # Test basic connectivity
        print("\n📡 Testing Basic API Connectivity...")
        self.test_root_endpoint()
        
        # Test status endpoints
        print("\n📊 Testing Status Endpoints...")
        self.test_status_endpoints()
        
        # Test optimization endpoints
        print("\n🔧 Testing Optimization Endpoints...")
        self.test_optimization_endpoint_invalid_credentials()
        self.test_optimization_endpoint_timeout()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📋 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
        else:
            print("⚠️  Some backend tests failed")
            
        return self.tests_passed / self.tests_run if self.tests_run > 0 else 0

def main():
    """Main test runner"""
    tester = OptimizationAPITester()
    success_rate = tester.run_all_tests()
    
    # Save detailed results
    try:
        with open('/tmp/backend_test_results.json', 'w') as f:
            json.dump({
                "timestamp": datetime.now().isoformat(),
                "success_rate": success_rate,
                "tests_run": tester.tests_run,
                "tests_passed": tester.tests_passed,
                "results": tester.test_results
            }, f, indent=2)
        print(f"\n📄 Detailed results saved to /tmp/backend_test_results.json")
    except Exception as e:
        print(f"⚠️  Could not save results: {e}")
    
    return 0 if success_rate >= 0.8 else 1

if __name__ == "__main__":
    sys.exit(main())