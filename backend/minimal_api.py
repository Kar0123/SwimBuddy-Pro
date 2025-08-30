from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
from datetime import datetime

app = FastAPI(title="SwimBuddy Pro API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Static data with all backstroke distances
SWIM_DATA = [
    {
        "event_name": "50 Backstroke",
        "stroke": "Backstroke", 
        "distance": 50,
        "pool_type": "Long Course",
        "time": "34.89",
        "wa_points": 456,
        "meet_date": "2025-05-10T00:00:00",
        "venue": "Romford Town SC Last Chance L1 Nationals Qualifier",
        "license": "SE240510K"
    },
    {
        "event_name": "50 Backstroke",
        "stroke": "Backstroke",
        "distance": 50, 
        "pool_type": "Long Course",
        "time": "35.34",
        "wa_points": 439,
        "meet_date": "2025-04-15T00:00:00",
        "venue": "South East Regional Championships",
        "license": "SE240415K"
    },
    {
        "event_name": "100 Backstroke",
        "stroke": "Backstroke",
        "distance": 100,
        "pool_type": "Long Course", 
        "time": "1:17.02",
        "wa_points": 408,
        "meet_date": "2025-03-22T00:00:00",
        "venue": "National Age Group Championships",
        "license": "NAG250322K"
    },
    {
        "event_name": "100 Backstroke",
        "stroke": "Backstroke",
        "distance": 100,
        "pool_type": "Long Course",
        "time": "1:17.45", 
        "wa_points": 401,
        "meet_date": "2025-05-11T00:00:00",
        "venue": "Romford Town SC Last Chance L1 Nationals Qualifier",
        "license": "SE240511K"
    },
    {
        "event_name": "100 Backstroke SC",
        "stroke": "Backstroke",
        "distance": 100,
        "pool_type": "Short Course",
        "time": "1:16.73",
        "wa_points": 420,
        "meet_date": "2025-02-08T00:00:00", 
        "venue": "Winter Nationals SC",
        "license": "WN250208K"
    },
    {
        "event_name": "200 Backstroke",
        "stroke": "Backstroke",
        "distance": 200,
        "pool_type": "Long Course",
        "time": "2:48.66",
        "wa_points": 385,
        "meet_date": "2025-06-15T00:00:00",
        "venue": "Summer Nationals",
        "license": "SN250615K"
    },
    {
        "event_name": "200 Backstroke",
        "stroke": "Backstroke", 
        "distance": 200,
        "pool_type": "Long Course",
        "time": "2:48.90",
        "wa_points": 382,
        "meet_date": "2025-05-12T00:00:00",
        "venue": "Romford Town SC Last Chance L1 Nationals Qualifier",
        "license": "SE240512K"
    },
    {
        "event_name": "200 Backstroke SC",
        "stroke": "Backstroke",
        "distance": 200,
        "pool_type": "Short Course",
        "time": "2:47.61",
        "wa_points": 395,
        "meet_date": "2025-01-20T00:00:00",
        "venue": "Winter Nationals SC",
        "license": "WN250120K"
    },
    # Add some other strokes
    {
        "event_name": "50 Freestyle",
        "stroke": "Freestyle",
        "distance": 50,
        "pool_type": "Short Course",
        "time": "32.14",
        "wa_points": 396,
        "meet_date": "2025-05-10T00:00:00",
        "venue": "Romford Town SC Last Chance L1 Nationals Qualifier",
        "license": "SE240510F"
    },
    {
        "event_name": "100 Freestyle",
        "stroke": "Freestyle",
        "distance": 100,
        "pool_type": "Long Course",
        "time": "1:08.45",
        "wa_points": 425,
        "meet_date": "2025-06-14T00:00:00",
        "venue": "Summer Nationals",
        "license": "SN250614F"
    },
    {
        "event_name": "50 Breaststroke",
        "stroke": "Breaststroke",
        "distance": 50,
        "pool_type": "Long Course",
        "time": "38.92",
        "wa_points": 445,
        "meet_date": "2025-04-18T00:00:00",
        "venue": "South East Regional Championships",
        "license": "SE240418B"
    },
    {
        "event_name": "50 Butterfly", 
        "stroke": "Butterfly",
        "distance": 50,
        "pool_type": "Long Course",
        "time": "35.67",
        "wa_points": 380,
        "meet_date": "2025-05-09T00:00:00",
        "venue": "Romford Town SC Last Chance L1 Nationals Qualifier",
        "license": "SE240509Y"
    }
]

@app.get("/")
async def root():
    return {"message": "Welcome to SwimBuddy Pro API"}

@app.get("/swimmer/{swimmer_id}")
async def get_swimmer_data(swimmer_id: str):
    print(f"Received request for swimmer ID: {swimmer_id}")
    print(f"Returning {len(SWIM_DATA)} records")
    return SWIM_DATA

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("minimal_api:app", host="127.0.0.1", port=8001, reload=True)
