from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from scraper.swim_scraper import SwimScraper
from models.swim_data import SwimData
from database.local_storage import LocalStorageClient
from typing import List
import uvicorn

app = FastAPI(title="SwimBuddy Pro API")

# Configure CORS - allow all origins in development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Initialize services - Create scraper instances as needed to avoid startup issues
db = LocalStorageClient()

@app.get("/")
async def root():
    return {"message": "Welcome to SwimBuddy Pro API"}

@app.get("/test")
async def test():
    return {"message": "Test endpoint working"}

@app.get("/swimmer/{swimmer_id}")
async def get_swimmer_data(swimmer_id: str):
    print(f"=== REQUEST RECEIVED FOR SWIMMER: {swimmer_id} ===")
    try:
        print(f"Received request for swimmer ID: {swimmer_id}")
        
        # For Khushi Rohit, use the known swimmer ID from SwimmingResults.org
        if swimmer_id.lower() in ['khushi', 'khushi rohit', '1507205']:
            actual_swimmer_id = '1507205'  # Khushi's confirmed swimmer ID
            print(f"Using Khushi's swimmer ID: {actual_swimmer_id}")
        else:
            actual_swimmer_id = swimmer_id
        
        # Create scraper instance for this request to avoid startup issues
        scraper = SwimScraper()
        
        try:
            # Get data from scraper
            swim_data = await scraper.get_swimmer_data(actual_swimmer_id)
            print(f"Scraper returned {len(swim_data) if swim_data else 0} records")
        except Exception as scraper_error:
            print(f"Scraper error: {str(scraper_error)}")
            raise HTTPException(status_code=500, detail=f"Scraper error: {str(scraper_error)}")
        
        if not swim_data:
            print("No data found for swimmer")
            raise HTTPException(status_code=404, detail="No data found for swimmer")
            
        print(f"Found {len(swim_data)} records for swimmer {actual_swimmer_id}")
        
        # Store in database
        try:
            await db.store_swimmer_data(actual_swimmer_id, swim_data)
        except Exception as db_error:
            print(f"Database error: {str(db_error)}")
            # Continue even if database storage fails
        
        # Convert to JSON-serializable format using Pydantic's model_dump method
        result = [data.model_dump(mode='json') for data in swim_data]
        print(f"Returning {len(result)} records")
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error in get_swimmer_data: {str(e)}")
        print(f"Error type: {type(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/swimmer/{swimmer_id}/history")
async def get_swimmer_history(swimmer_id: str) -> dict:
    try:
        return await db.get_swimmer_history(swimmer_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
