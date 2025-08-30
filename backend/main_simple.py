from fastapi import FastAPI

app = FastAPI(title="SwimBuddy Pro API")

@app.get("/")
async def root():
    return {"message": "Welcome to SwimBuddy Pro API"}

@app.get("/test")
async def test():
    return {"message": "Test endpoint working"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main_simple:app", host="0.0.0.0", port=8000, reload=True)
