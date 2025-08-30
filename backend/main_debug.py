from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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
        print(f"Processing request for swimmer ID: {swimmer_id}")
        
        # Try importing the scraper
        try:
            from scraper.swim_scraper import SwimScraper
            print("SwimScraper imported successfully")
        except Exception as import_error:
            print(f"Import error: {import_error}")
            import traceback
            print(f"Import traceback: {traceback.format_exc()}")
        
        # Return a simple test response that matches the SwimData interface
        return [
            {
                "event_name": "50 Freestyle",
                "stroke": "Freestyle", 
                "distance": 50,
                "pool_type": "25m",
                "time": "25.50",
                "wa_points": 650,
                "meet_date": "2024-01-15",
                "venue": "Test Pool",
                "license": "TEST123"
            },
            {
                "event_name": "100 Freestyle",
                "stroke": "Freestyle",
                "distance": 100,
                "pool_type": "25m", 
                "time": "56.20",
                "wa_points": 620,
                "meet_date": "2024-01-20",
                "venue": "Test Pool",
                "license": "TEST124"
            },
            {
                "event_name": "50 Backstroke",
                "stroke": "Backstroke",
                "distance": 50,
                "pool_type": "25m",
                "time": "30.10",
                "wa_points": 580,
                "meet_date": "2024-02-01",
                "venue": "Test Pool", 
                "license": "TEST125"
            },
            {
                "event_name": "100 Backstroke",
                "stroke": "Backstroke",
                "distance": 100,
                "pool_type": "25m",
                "time": "1:05.80",
                "wa_points": 570,
                "meet_date": "2024-02-05",
                "venue": "Test Pool",
                "license": "TEST126"
            },
            {
                "event_name": "200 Backstroke", 
                "stroke": "Backstroke",
                "distance": 200,
                "pool_type": "25m",
                "time": "2:25.40",
                "wa_points": 560,
                "meet_date": "2024-02-10",
                "venue": "Test Pool",
                "license": "TEST127"
            }
        ]
        
    except Exception as e:
        print(f"Error in get_swimmer_data: {str(e)}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/swimmer/{swimmer_id}/history")
async def get_swimmer_history(swimmer_id: str) -> dict:
    try:
        from database.local_storage import LocalStorageClient
        db = LocalStorageClient()
        return await db.get_swimmer_history(swimmer_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
