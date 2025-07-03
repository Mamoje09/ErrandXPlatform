"""
Flutterwave payment integration for ErrandX platform
"""
import os
import hashlib
import hmac
import requests
from typing import Dict, Any
from decimal import Decimal

class FlutterwavePayments:
    """Flutterwave payment service integration"""
    
    def __init__(self):
        self.public_key = os.getenv("FLUTTERWAVE_PUBLIC_KEY")
        self.secret_key = os.getenv("FLUTTERWAVE_SECRET_KEY")
        self.base_url = "https://api.flutterwave.com/v3"
        self.webhook_hash = os.getenv("FLUTTERWAVE_WEBHOOK_HASH")
        
    def initialize_payment(
        self,
        amount: Decimal,
        email: str,
        tx_ref: str,
        customer_name: str,
        customer_phone: str,
        description: str,
        redirect_url: str = "https://your-app.com/payment/callback"
    ) -> Dict[str, Any]:
        """Initialize a payment with Flutterwave"""
        
        if not self.public_key or not self.secret_key:
            return {
                "status": "error",
                "message": "Flutterwave keys not configured. Please add FLUTTERWAVE_PUBLIC_KEY and FLUTTERWAVE_SECRET_KEY to your environment variables.",
                "data": {}
            }
        
        url = f"{self.base_url}/payments"
        
        payload = {
            "tx_ref": tx_ref,
            "amount": str(amount),
            "currency": "NGN",  # Nigerian Naira - change as needed
            "redirect_url": redirect_url,
            "meta": {
                "platform": "ErrandX"
            },
            "customer": {
                "email": email,
                "phonenumber": customer_phone,
                "name": customer_name
            },
            "customizations": {
                "title": "ErrandX Service Payment",
                "logo": "https://your-logo-url.com/logo.png",
                "description": description
            }
        }
        
        headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.post(url, json=payload, headers=headers)
            response_data = response.json()
            
            if response.status_code == 200 and response_data.get("status") == "success":
                return {
                    "status": "success",
                    "message": "Payment initialized successfully",
                    "data": {
                        "payment_link": response_data["data"]["link"],
                        "payment_id": response_data["data"]["id"],
                        "tx_ref": tx_ref
                    }
                }
            else:
                return {
                    "status": "error",
                    "message": response_data.get("message", "Payment initialization failed"),
                    "data": {}
                }
        except requests.RequestException as e:
            return {
                "status": "error",
                "message": f"Network error: {str(e)}",
                "data": {}
            }
    
    def verify_payment(self, transaction_id: str) -> Dict[str, Any]:
        """Verify a payment transaction"""
        
        if not self.secret_key:
            return {
                "status": "error",
                "message": "Flutterwave secret key not configured",
                "data": {}
            }
        
        url = f"{self.base_url}/transactions/{transaction_id}/verify"
        
        headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.get(url, headers=headers)
            response_data = response.json()
            
            if response.status_code == 200 and response_data.get("status") == "success":
                return {
                    "status": "success",
                    "message": "Payment verified successfully",
                    "data": response_data["data"]
                }
            else:
                return {
                    "status": "error",
                    "message": response_data.get("message", "Payment verification failed"),
                    "data": {}
                }
        except requests.RequestException as e:
            return {
                "status": "error",
                "message": f"Network error: {str(e)}",
                "data": {}
            }
    
    def verify_webhook(self, payload: Dict[str, Any]) -> bool:
        """Verify webhook signature from Flutterwave"""
        
        if not self.webhook_hash:
            # If no webhook hash is configured, skip verification
            # In production, you should always configure this
            return True
        
        # Get the signature from headers (you'll need to pass this from the webhook endpoint)
        signature = payload.get("signature")
        if not signature:
            return False
        
        # Verify the signature
        expected_signature = hmac.new(
            self.webhook_hash.encode(),
            str(payload).encode(),
            hashlib.sha256
        ).hexdigest()
        
        return hmac.compare_digest(signature, expected_signature)
    
    def get_payment_plans(self) -> Dict[str, Any]:
        """Get available payment plans"""
        
        if not self.secret_key:
            return {
                "status": "error",
                "message": "Flutterwave secret key not configured",
                "data": []
            }
        
        url = f"{self.base_url}/payment-plans"
        
        headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.get(url, headers=headers)
            response_data = response.json()
            
            if response.status_code == 200:
                return {
                    "status": "success",
                    "message": "Payment plans retrieved successfully",
                    "data": response_data.get("data", [])
                }
            else:
                return {
                    "status": "error",
                    "message": response_data.get("message", "Failed to retrieve payment plans"),
                    "data": []
                }
        except requests.RequestException as e:
            return {
                "status": "error",
                "message": f"Network error: {str(e)}",
                "data": []
            }
    
    def create_virtual_account(self, email: str, firstname: str, lastname: str) -> Dict[str, Any]:
        """Create a virtual account for a user"""
        
        if not self.secret_key:
            return {
                "status": "error",
                "message": "Flutterwave secret key not configured",
                "data": {}
            }
        
        url = f"{self.base_url}/virtual-account-numbers"
        
        payload = {
            "email": email,
            "is_permanent": True,
            "bvn": "12345678901",  # You should collect this from users
            "tx_ref": f"errandx_va_{email}_{int(time.time())}",
            "phonenumber": "08000000000",  # You should use actual phone number
            "firstname": firstname,
            "lastname": lastname,
            "narration": f"ErrandX Virtual Account for {firstname} {lastname}"
        }
        
        headers = {
            "Authorization": f"Bearer {self.secret_key}",
            "Content-Type": "application/json"
        }
        
        try:
            response = requests.post(url, json=payload, headers=headers)
            response_data = response.json()
            
            if response.status_code == 200 and response_data.get("status") == "success":
                return {
                    "status": "success",
                    "message": "Virtual account created successfully",
                    "data": response_data["data"]
                }
            else:
                return {
                    "status": "error",
                    "message": response_data.get("message", "Virtual account creation failed"),
                    "data": {}
                }
        except requests.RequestException as e:
            return {
                "status": "error",
                "message": f"Network error: {str(e)}",
                "data": {}
            }