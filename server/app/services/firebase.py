import firebase_admin
from firebase_admin import credentials, firestore, auth
import os
from dotenv import load_dotenv

load_dotenv()

# Get the absolute path to the server directory
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CRED_FILENAME = os.getenv("FIREBASE_CREDENTIALS_PATH", "serviceAccountKey.json")
cred_path = os.path.join(BASE_DIR, CRED_FILENAME)

print(f"--- Firebase Setup ---")
print(f"Looking for key at: {cred_path}")

if not firebase_admin._apps:
    try:
        if os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
            print("SUCCESS: Firebase Admin Initialized!")
        else:
            print(f"CRITICAL ERROR: Service Account Key NOT FOUND at {cred_path}")
    except Exception as e:
        print(f"CRITICAL ERROR initializing Firebase: {e}")
else:
    print("Firebase App already initialized.")

def get_db():
    return firestore.client()

def get_auth():
    return auth
