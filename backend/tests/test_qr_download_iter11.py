"""
Test QR Download Feature - Iteration 11
Tests for QR code generation and registry endpoints
to ensure the download feature backend support works correctly.
"""

import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL')

class TestPublicQRGeneration:
    """Public QR code generation endpoint tests"""
    
    def test_generate_qr_code(self):
        """Test POST /api/public/generate-qr creates QR in correct format"""
        response = requests.post(
            f"{BASE_URL}/api/public/generate-qr",
            json={"name": "Test Iter11 User"},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "qr_code" in data, "Response should contain qr_code"
        assert "name" in data, "Response should contain name"
        assert "qr_id" in data, "Response should contain qr_id"
        assert data["name"] == "Test Iter11 User", "Name should match input"
        assert data["qr_code"].startswith("IRONFORGE-MEMBER-"), "QR code should have IRONFORGE-MEMBER prefix"
        print(f"Generated QR: {data['qr_code']}")

    def test_generate_qr_without_name_fails(self):
        """Test POST /api/public/generate-qr fails without name"""
        response = requests.post(
            f"{BASE_URL}/api/public/generate-qr",
            json={},
            headers={"Content-Type": "application/json"}
        )
        # Should return 422 for validation error or 400 for bad request
        assert response.status_code in [400, 422], f"Expected 400/422, got {response.status_code}"


class TestQRRegistryAuthentication:
    """QR Registry endpoints require authentication"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token"""
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"username": "Arun", "password": "arun@1234"},
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 200, "Login should succeed"
        data = response.json()
        return data.get("token") or data.get("access_token")

    def test_qr_registry_requires_auth(self):
        """Test GET /api/qr-registry requires authentication"""
        response = requests.get(f"{BASE_URL}/api/qr-registry")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"

    def test_qr_registry_list_with_auth(self, auth_token):
        """Test GET /api/qr-registry returns list of QR entries"""
        response = requests.get(
            f"{BASE_URL}/api/qr-registry",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"Found {len(data)} QR entries in registry")
        
        # Verify each entry has required fields for download
        if len(data) > 0:
            entry = data[0]
            assert "id" in entry, "Entry should have id"
            assert "name" in entry, "Entry should have name"
            assert "qr_code" in entry, "Entry should have qr_code"
            assert "entry_type" in entry, "Entry should have entry_type"
            print(f"First entry: {entry['name']} - {entry['qr_code']}")

    def test_qr_registry_create_and_get(self, auth_token):
        """Test POST /api/qr-registry creates entry that can be retrieved"""
        # Create new QR entry
        create_response = requests.post(
            f"{BASE_URL}/api/qr-registry",
            json={"name": "TEST_Iter11_Registry", "entry_type": "member"},
            headers={
                "Authorization": f"Bearer {auth_token}",
                "Content-Type": "application/json"
            }
        )
        assert create_response.status_code in [200, 201], f"Expected 200/201, got {create_response.status_code}"
        
        created = create_response.json()
        assert "id" in created, "Created entry should have id"
        assert "qr_code" in created, "Created entry should have qr_code"
        assert created["name"] == "TEST_Iter11_Registry"
        print(f"Created QR entry with ID: {created['id']}")
        
        # Verify entry appears in list
        list_response = requests.get(
            f"{BASE_URL}/api/qr-registry",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert list_response.status_code == 200
        
        entries = list_response.json()
        found = any(e["id"] == created["id"] for e in entries)
        assert found, "Created entry should appear in list"
        print("Entry verified in registry list")


class TestQRCodeFormat:
    """Verify QR code format is consistent for download feature"""
    
    def test_public_qr_format(self):
        """Test public QR generation returns proper format"""
        response = requests.post(
            f"{BASE_URL}/api/public/generate-qr",
            json={"name": "Format Test User"},
            headers={"Content-Type": "application/json"}
        )
        data = response.json()
        
        qr_code = data.get("qr_code", "")
        assert qr_code.startswith("IRONFORGE-MEMBER-"), "Should have prefix"
        assert len(qr_code) == len("IRONFORGE-MEMBER-XXXXXXXX"), f"QR code should be correct length, got {len(qr_code)}"
        
        # The 8-char suffix should be hex
        suffix = qr_code.replace("IRONFORGE-MEMBER-", "")
        assert len(suffix) == 8, f"Suffix should be 8 chars, got {len(suffix)}"
        assert all(c in "0123456789ABCDEF" for c in suffix), f"Suffix should be hex, got {suffix}"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
