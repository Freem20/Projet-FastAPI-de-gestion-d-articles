from fastapi import FastAPI
from motor.motor_asyncio import AsyncIOMotorClient
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI, HTTPException
from bson import ObjectId # Import ObjectId for MongoDB _id handling
app = FastAPI()

# Mount the static directory to serve static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# MongoDB connectionn
client = AsyncIOMotorClient("mongodb://localhost:27017")
db = client['Magasin']
collection = db['Produits']

# Redirect root ("/") to the index.html in the static folder
@app.get("/", include_in_schema=False)
async def root():
 return RedirectResponse(url="/static/index.html")

# Create (Insert Document)
@app.post("/create")
async def create_document(document: dict):
     result = await collection.insert_one(document)
     return {"id": str(result.inserted_id), "message": "Document created"}
# Read (Read Documents)
@app.get("/read")
async def read_documents():
     documents = await collection.find().to_list()
     for document in documents:
          document["_id"] = str(document["_id"])
     return documents
# Delete (Delete Document)
@app.delete("/delete/{product_id}")
async def delete_document(product_id: str):
     if not ObjectId.is_valid(product_id):
          raise HTTPException(status_code=400, detail="Invalid product ID")

     result = await collection.delete_one({"_id": ObjectId(product_id)})
     if result.deleted_count == 0:
           raise HTTPException(status_code=404, detail="Product not found")
     return {"message": "Product deleted successfully"}
if __name__ == "__main__":
     import uvicorn
     uvicorn.run(app, host="127.0.0.1", port=8000)