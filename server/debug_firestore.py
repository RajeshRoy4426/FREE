import firebase_admin
from firebase_admin import credentials, firestore
import os

# Path to your service account key
cred_path = "serviceAccountKey.json"

def debug_connection():
    try:
        # Initialize Firebase if not already initialized
        if not firebase_admin._apps:
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
        
        db = firestore.client()
        
        print("--- Debugging Firestore Connection ---")
        
        # 1. Check 'products' collection (lowercase)
        print("\nChecking 'products' (lowercase)...")
        products = db.collection("products").limit(1).get()
        if len(products) > 0:
            print(f"SUCCESS: Found {len(products)} document(s) in 'products'")
            print(f"Sample ID: {products[0].id}")
        else:
            print("FAILED: No documents found in 'products'")

        # 2. Check 'Products' collection (uppercase)
        print("\nChecking 'Products' (uppercase)...")
        products_upper = db.collection("Products").limit(1).get()
        if len(products_upper) > 0:
            print(f"SUCCESS: Found {len(products_upper)} document(s) in 'Products'")
            print(f"Sample ID: {products_upper[0].id}")
        else:
            print("FAILED: No documents found in 'Products'")

        # 3. Check 'Orders' collection (uppercase)
        print("\nChecking 'Orders' (uppercase)...")
        orders = db.collection("Orders").limit(1).get()
        if len(orders) > 0:
            print(f"SUCCESS: Found {len(orders)} document(s) in 'Orders'")
            print(f"Sample ID: {orders[0].id}")
        else:
            print("FAILED: No documents found in 'Orders'")

        print("\n-------------------------------------")

    except Exception as e:
        print(f"\n[ERROR] Debug script failed: {e}")

if __name__ == "__main__":
    debug_connection()
