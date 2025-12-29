import firebase_admin
from firebase_admin import credentials, firestore
import os

# Path to your service account key
cred_path = "serviceAccountKey.json"

def analyze_firestore():
    if not os.path.exists(cred_path):
        print(f"\n[ERROR] '{cred_path}' not found!")
        print("Please download your service account key from the Firebase Console")
        print("and place it in the 'server' directory with the name 'serviceAccountKey.json'.")
        return

    try:
        # Initialize Firebase
        cred = credentials.Certificate(cred_path)
        if not firebase_admin._apps:
            firebase_admin.initialize_app(cred)
        
        db = firestore.client()
        
        print("\n--- Connecting to Firestore ---")
        
        # Get all collections
        collections = db.collections()
        found_collections = False

        print("\nAnalyzed Structure:")
        print("===================")

        for collection in collections:
            found_collections = True
            coll_name = collection.id
            print(f"\nCollection: '{coll_name}'")
            
            # Get one document to see fields
            docs = collection.limit(1).stream()
            doc_found = False
            for doc in docs:
                doc_found = True
                data = doc.to_dict()
                print("  Fields detected:")
                for key, value in data.items():
                    val_type = type(value).__name__
                    print(f"    - {key}: {val_type}")
            
            if not doc_found:
                print("  (Collection is empty)")

        if not found_collections:
            print("\n[INFO] No collections found in the database.")
            print("Make sure your project has data and the keys are correct.")

        print("\n===================")
        print("Analysis Complete.")

    except Exception as e:
        print(f"\n[ERROR] Failed to connect or analyze: {e}")

if __name__ == "__main__":
    analyze_firestore()
