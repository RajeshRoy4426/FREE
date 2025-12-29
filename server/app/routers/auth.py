from fastapi import APIRouter, HTTPException, status
from app.models.user import AdminSignup, TokenSchema
from app.services.firebase import get_auth, get_db
from firebase_admin import firestore # Added import

router = APIRouter()

@router.post("/verify", summary="Verify OTP Login")
async def verify_login(token_data: TokenSchema):
    """
    Verifies the Firebase ID Token sent after Phone OTP.
    Returns the user profile if it exists.
    """
    try:
        # 1. Verify Token
        decoded_token = get_auth().verify_id_token(token_data.idToken)
        uid = decoded_token['uid']
        phone_number = decoded_token.get('phone_number')

        # 2. Check if Admin Profile exists in Firestore
        db = get_db()
        user_doc = db.collection("profiles").document(uid).get()

        if not user_doc.exists:
            # User verified phone but hasn't registered details yet
            return {
                "message": "User verified but not registered",
                "status": "unregistered",
                "uid": uid,
                "phoneNumber": phone_number
            }

        user_data = user_doc.to_dict()
        return {
            "message": "Login successful",
            "status": "success",
            "uid": uid,
            "profile": user_data
        }

    except Exception as e:
        print(f"Auth Error: {e}")
        raise HTTPException(status_code=401, detail="Invalid or Expired Token")


@router.post("/signup", status_code=status.HTTP_201_CREATED, summary="Complete Admin Registration")
async def register_admin(data: AdminSignup):
    """
    Completes registration by saving Name/Email for the verified Phone User.
    """
    try:
        # 1. Verify Token again to ensure identity
        decoded_token = get_auth().verify_id_token(data.idToken)
        uid = decoded_token['uid']
        phone_number = decoded_token.get('phone_number')

        # 2. Update Firebase Auth Profile (DisplayName, Email)
        get_auth().update_user(
            uid,
            email=data.email,
            display_name=data.name
        )

        # 3. Create/Update Admin Profile in Firestore
        db = get_db()
        profile_data = {
            "uid": uid,
            "name": data.name,
            "email": data.email,
            "mobileNumber": phone_number,
            "role": "admin",
            "createdAt": firestore.SERVER_TIMESTAMP
        }
        
        # Merge=True ensures we don't overwrite existing data if they re-register
        db.collection("profiles").document(uid).set(profile_data, merge=True)

        return {
            "message": "Admin registered successfully",
            "uid": uid,
            "profile": profile_data
        }

    except Exception as e:
        print(f"Signup Error: {e}")
        raise HTTPException(status_code=400, detail=str(e))
