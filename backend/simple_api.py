"""
SwimBuddy Pro - Simple, Fast, Kid-Friendly Swimming Dashboard API
Clean and reliable backend for young swimmers
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests
from bs4 import BeautifulSoup
from typing import List, Dict
import time
from datetime import datetime

app = FastAPI(title="SwimBuddy Pro - Kid-Friendly Swimming API")

# Simple CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Simple in-memory cache with persistence (faster than file-based)
import json
import os
cache = {}
CACHE_DURATION = 3600  # 1 hour cache
CACHE_FILE = "swim_cache.json"

def load_cache():
    """Load cache from file if it exists"""
    global cache
    if os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, 'r') as f:
                cache = json.load(f)
        except:
            cache = {}

def save_cache():
    """Save cache to file"""
    try:
        with open(CACHE_FILE, 'w') as f:
            json.dump(cache, f)
    except:
        pass

# Load existing cache on startup
load_cache()

@app.get("/")
async def welcome():
    return {"message": "🏊‍♀️ Welcome to SwimBuddy Pro!"}

@app.get("/swimmer/{swimmer_id}")
async def get_swimmer_data(swimmer_id: str):
    """Get swimming data - simple and fast!"""
    
    try:
        print(f"🏊‍♀️ Getting swim data for: {swimmer_id}")
        
        # Check cache first (super fast!)
        cache_key = f"swimmer_{swimmer_id}"
        now = time.time()
        
        if cache_key in cache:
            cached_data, cached_time = cache[cache_key]
            if now - cached_time < CACHE_DURATION:
                print(f"✅ Using cached data ({len(cached_data)} records)")
                return cached_data
        
        # For Khushi, use her known ID
        if swimmer_id.lower() in ['khushi', 'khushi rohit', '1507205']:
            actual_swimmer_id = '1507205'
        else:
            actual_swimmer_id = swimmer_id
        
        print(f"🔍 Fetching fresh data for swimmer {actual_swimmer_id}...")
        
        # Simple direct scraping (no Selenium overhead)
        swim_data = await scrape_swimming_data(actual_swimmer_id)
        
        if not swim_data:
            print("❌ No swimming data found")
            raise HTTPException(status_code=404, detail="No swimming data found")
        
        # Cache the results
        cache[cache_key] = (swim_data, now)
        save_cache()  # Persist cache
        
        print(f"🎉 Success! Found {len(swim_data)} swim records")
        return swim_data
        
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        print(f"💥 Error in get_swimmer_data: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error getting swim data: {str(e)}")

async def scrape_swimming_data(swimmer_id: str) -> List[Dict]:
    """Simple, fast scraping without heavy dependencies"""
    
    try:
        # Use requests (much faster than Selenium)
        url = f"https://www.swimmingresults.org/individualbest/personal_best.php?tiref={swimmer_id}&mode=A"
        
        print(f"📡 Fetching from: {url}")
        
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        print(f"📄 Got response, length: {len(response.content)} bytes")
        
        # Parse with BeautifulSoup (lightweight)
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Debug: Look for any tables
        tables = soup.find_all('table')
        print(f"🔍 Found {len(tables)} tables on page")
        
        # Find swimming data tables
        swim_records = []
        
        for table_idx, table in enumerate(tables):
            print(f"📊 Checking table {table_idx + 1}")
            rows = table.find_all('tr')
            print(f"   Rows in table: {len(rows)}")
            
            # Determine pool type based on table position
            pool_type = "LC" if table_idx == 0 else "SC"
            
            for row_idx, row in enumerate(rows):
                cells = row.find_all(['td', 'th'])
                
                # Skip header row (row 0) and require at least 6 cells
                if row_idx == 0 or len(cells) < 6:
                    continue
                
                cell_texts = [cell.get_text(strip=True) for cell in cells]
                
                # Expected format: [Event, Time, Converted, Points, Date, Meet, Venue, License, Level]
                if len(cell_texts) >= 6:
                    event_name = cell_texts[0]
                    time_text = cell_texts[1]
                    points_text = cell_texts[3] if len(cell_texts) > 3 else "0"
                    date_text = cell_texts[4] if len(cell_texts) > 4 else ""
                    meet_text = cell_texts[5] if len(cell_texts) > 5 else ""
                    venue_text = cell_texts[6] if len(cell_texts) > 6 else ""
                    
                    print(f"   🏊‍♀️ Processing: {event_name} | {time_text} | {date_text}")
                    
                    # Check if this looks like a swimming event with valid time
                    if (event_name and time_text and 
                        (':' in time_text or time_text.replace('.', '').isdigit()) and
                        any(stroke_name in event_name.lower() for stroke_name in ['freestyle', 'backstroke', 'breaststroke', 'butterfly', 'medley']) and
                        any(char.isdigit() for char in event_name)):
                        
                        # Parse distance and stroke
                        distance = extract_distance(event_name)
                        stroke = extract_stroke(event_name)
                        
                        if distance and stroke:
                            swim_record = {
                                "event_name": event_name,
                                "stroke": stroke,
                                "distance": distance,
                                "pool_type": pool_type,
                                "time": time_text,
                                "wa_points": int(points_text) if points_text.isdigit() else 0,
                                "meet_date": parse_date(date_text),
                                "venue": venue_text,
                                "license": "",
                                "meet_name": meet_text
                            }
                            swim_records.append(swim_record)
                            print(f"   ✅ Added record: {distance}m {stroke} ({pool_type}) - {time_text} on {swim_record['meet_date']}")
                        else:
                            print(f"   ❌ Could not parse distance/stroke from: {event_name}")
                    else:
                        print(f"   ⏭️ Skipping non-swimming row: {event_name}")
        
        print(f"📊 Final result: {len(swim_records)} swim records")
        return swim_records
        
    except requests.RequestException as e:
        print(f"🌐 Network error: {e}")
        return []
    except Exception as e:
        print(f"💥 Parsing error: {e}")
        import traceback
        traceback.print_exc()
        return []

def extract_distance(event_text: str) -> int:
    """Extract distance from event name"""
    try:
        # Look for numbers at the start
        import re
        match = re.search(r'^(\d+)', event_text.strip())
        if match:
            return int(match.group(1))
    except:
        pass
    return 0

def extract_stroke(event_text: str) -> str:
    """Extract stroke type from event name"""
    event_lower = event_text.lower()
    
    if 'freestyle' in event_lower:
        return 'Freestyle'
    elif 'backstroke' in event_lower:
        return 'Backstroke'
    elif 'breaststroke' in event_lower:
        return 'Breaststroke'
    elif 'butterfly' in event_lower:
        return 'Butterfly'
    elif 'medley' in event_lower:
        return 'Individual Medley'
    
    return 'Unknown'

def parse_date(date_text: str) -> str:
    """Parse date into consistent format"""
    if not date_text:
        return datetime.now().strftime('%Y-%m-%d')
    
    try:
        # Try common date formats
        for fmt in ['%d/%m/%y', '%d/%m/%Y', '%d-%m-%y', '%d-%m-%Y', '%Y-%m-%d']:
            try:
                parsed = datetime.strptime(date_text.strip(), fmt)
                return parsed.strftime('%Y-%m-%d')
            except:
                continue
                
        # If all formats fail, try to parse manually
        if '/' in date_text:
            parts = date_text.strip().split('/')
            if len(parts) == 3:
                day, month, year = parts
                # Convert 2-digit year to 4-digit
                if len(year) == 2:
                    year_int = int(year)
                    # Assume 20xx for years 00-30, 19xx for years 31-99
                    if year_int <= 30:
                        year = f"20{year}"
                    else:
                        year = f"19{year}"
                
                try:
                    parsed = datetime(int(year), int(month), int(day))
                    return parsed.strftime('%Y-%m-%d')
                except:
                    pass
                    
    except:
        pass
    
    return datetime.now().strftime('%Y-%m-%d')

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8003)
