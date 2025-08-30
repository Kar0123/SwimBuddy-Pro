from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from data.static_data import get_static_swim_data

app = FastAPI(title="SwimBuddy Pro API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
async def root():
    return {"message": "Welcome to SwimBuddy Pro API"}

@app.get("/swimmer/{swimmer_id}")
async def get_swimmer_data(swimmer_id: str):
    try:
        print(f"Received request for swimmer ID: {swimmer_id}")
        swim_data = get_static_swim_data()
        print(f"Returning {len(swim_data)} records")
        result = [data.model_dump(mode='json') for data in swim_data]
        return result
    except Exception as e:
        print(f"Error: {e}")
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("simple_main:app", host="127.0.0.1", port=8001, reload=True)
