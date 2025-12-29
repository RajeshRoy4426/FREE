from fastapi import APIRouter, HTTPException
from typing import List
from app.models.product import Product
from app.services.firebase import get_db

router = APIRouter()

@router.get("/")
async def get_products():
    try:
        db = get_db()
        products_ref = db.collection("products")
        docs = products_ref.get()
        products = []
        for doc in docs:
            product_data = doc.to_dict()
            product_data["id"] = doc.id
            products.append(product_data)
        
        # Debugging: Print count
        print(f"API: Found {len(products)} products")
        return products
    except Exception as e:
        # Don't swallow the error, show it!
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Database Error: {str(e)}")

@router.post("/", response_model=Product)
async def create_product(product: Product):
    try:
        db = get_db()
        product_dict = product.dict(exclude={"id"})
        # Ensure correct types for specific fields if needed
        update_time, product_ref = db.collection("products").add(product_dict)
        product.id = product_ref.id
        return product
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{product_id}", response_model=Product)
async def update_product(product_id: str, product: Product):
    try:
        db = get_db()
        product_ref = db.collection("products").document(product_id)
        
        # Check if exists
        if not product_ref.get().exists:
            raise HTTPException(status_code=404, detail="Product not found")
            
        product_dict = product.dict(exclude={"id"})
        product_ref.update(product_dict)
        
        product.id = product_id
        return product
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{product_id}", status_code=204)
async def delete_product(product_id: str):
    try:
        db = get_db()
        product_ref = db.collection("products").document(product_id)
        
        # Check if exists
        if not product_ref.get().exists:
            raise HTTPException(status_code=404, detail="Product not found")
            
        product_ref.delete()
        return
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
