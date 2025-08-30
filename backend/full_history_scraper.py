"""
Enhanced Swimming Data Scraper - Full Historical Progression
Gets complete race history for proper performance analysis
"""

import requests
from bs4 import BeautifulSoup
from typing import List, Dict
import json
from datetime import datetime

def scrape_full_swimming_history(swimmer_id: str = '1507205') -> List[Dict]:
    """
    Scrape complete swimming history from individual event detail pages
    This gives us proper progression data instead of just personal bests
    """
    base_url = 'https://www.swimmingresults.org'
    all_results = []
    
    # Event mappings for the website
    events = [
        # Freestyle events
        {'stroke': 'Freestyle', 'distance': 50, 'tstroke': 1, 'course': 'L'},   # LC
        {'stroke': 'Freestyle', 'distance': 50, 'tstroke': 1, 'course': 'S'},   # SC
        {'stroke': 'Freestyle', 'distance': 100, 'tstroke': 2, 'course': 'L'},
        {'stroke': 'Freestyle', 'distance': 100, 'tstroke': 2, 'course': 'S'},
        {'stroke': 'Freestyle', 'distance': 200, 'tstroke': 3, 'course': 'L'},
        {'stroke': 'Freestyle', 'distance': 200, 'tstroke': 3, 'course': 'S'},
        
        # Backstroke events
        {'stroke': 'Backstroke', 'distance': 50, 'tstroke': 13, 'course': 'L'},
        {'stroke': 'Backstroke', 'distance': 50, 'tstroke': 13, 'course': 'S'},
        {'stroke': 'Backstroke', 'distance': 100, 'tstroke': 14, 'course': 'L'},
        {'stroke': 'Backstroke', 'distance': 100, 'tstroke': 14, 'course': 'S'},
        {'stroke': 'Backstroke', 'distance': 200, 'tstroke': 15, 'course': 'L'},
        {'stroke': 'Backstroke', 'distance': 200, 'tstroke': 15, 'course': 'S'},
        
        # Breaststroke events
        {'stroke': 'Breaststroke', 'distance': 50, 'tstroke': 7, 'course': 'L'},
        {'stroke': 'Breaststroke', 'distance': 50, 'tstroke': 7, 'course': 'S'},
        {'stroke': 'Breaststroke', 'distance': 100, 'tstroke': 8, 'course': 'L'},
        {'stroke': 'Breaststroke', 'distance': 100, 'tstroke': 8, 'course': 'S'},
        {'stroke': 'Breaststroke', 'distance': 200, 'tstroke': 9, 'course': 'L'},
        {'stroke': 'Breaststroke', 'distance': 200, 'tstroke': 9, 'course': 'S'},
        
        # Butterfly events
        {'stroke': 'Butterfly', 'distance': 50, 'tstroke': 10, 'course': 'L'},
        {'stroke': 'Butterfly', 'distance': 50, 'tstroke': 10, 'course': 'S'},
        {'stroke': 'Butterfly', 'distance': 100, 'tstroke': 11, 'course': 'L'},
        {'stroke': 'Butterfly', 'distance': 100, 'tstroke': 11, 'course': 'S'},
        {'stroke': 'Butterfly', 'distance': 200, 'tstroke': 12, 'course': 'L'},
        {'stroke': 'Butterfly', 'distance': 200, 'tstroke': 12, 'course': 'S'},
        
        # Individual Medley events (correct tstroke mappings)
        {'stroke': 'Individual Medley', 'distance': 100, 'tstroke': 18, 'course': 'S'},  # 100 IM only SC
        {'stroke': 'Individual Medley', 'distance': 200, 'tstroke': 16, 'course': 'L'},  # 200 IM LC
        {'stroke': 'Individual Medley', 'distance': 200, 'tstroke': 16, 'course': 'S'},  # 200 IM SC
        {'stroke': 'Individual Medley', 'distance': 400, 'tstroke': 17, 'course': 'L'},  # 400 IM LC
        {'stroke': 'Individual Medley', 'distance': 400, 'tstroke': 17, 'course': 'S'},  # 400 IM SC
        
        # Longer distance Freestyle events
        {'stroke': 'Freestyle', 'distance': 400, 'tstroke': 4, 'course': 'L'},
        {'stroke': 'Freestyle', 'distance': 400, 'tstroke': 4, 'course': 'S'},
        {'stroke': 'Freestyle', 'distance': 800, 'tstroke': 5, 'course': 'L'},
        {'stroke': 'Freestyle', 'distance': 800, 'tstroke': 5, 'course': 'S'},
        {'stroke': 'Freestyle', 'distance': 1500, 'tstroke': 6, 'course': 'L'},
    ]
    
    print(f"🏊‍♀️ Scraping complete swimming history for swimmer {swimmer_id}...")
    
    for event in events:
        try:
            url = f"{base_url}/individualbest/personal_best_time_date.php?back=individualbestname&name=&tiref={swimmer_id}&mode=A&tstroke={event['tstroke']}&tcourse={event['course']}"
            
            print(f"Getting {event['distance']}m {event['stroke']} ({'LC' if event['course'] == 'L' else 'SC'})...")
            
            response = requests.get(url)
            if response.status_code != 200:
                continue
                
            soup = BeautifulSoup(response.content, 'html.parser')
            tables = soup.find_all('table')
            
            if not tables:
                continue
                
            # Process the main results table (usually first one)
            table = tables[0]
            rows = table.find_all('tr')
            
            for row in rows[1:]:  # Skip header row
                cells = row.find_all('td')
                if len(cells) >= 6:  # Ensure we have enough data
                    try:
                        time_text = cells[0].get_text(strip=True)
                        wa_points = cells[1].get_text(strip=True)
                        round_type = cells[2].get_text(strip=True)
                        date_text = cells[3].get_text(strip=True)
                        meet_name = cells[4].get_text(strip=True)
                        venue = cells[5].get_text(strip=True)
                        
                        # Parse date (format: DD/MM/YY)
                        if date_text and '/' in date_text:
                            try:
                                date_parts = date_text.split('/')
                                if len(date_parts) == 3:
                                    day, month, year = date_parts
                                    # Handle 2-digit year
                                    if len(year) == 2:
                                        year = '20' + year if int(year) < 50 else '19' + year
                                    meet_date = f"{year}-{month.zfill(2)}-{day.zfill(2)}"
                                else:
                                    continue
                            except:
                                continue
                        else:
                            continue
                            
                        # Skip empty times
                        if not time_text or time_text == '-':
                            continue
                            
                        # Build result record
                        result = {
                            'event_name': f"{event['distance']} {event['stroke']}",
                            'stroke': event['stroke'],
                            'distance': event['distance'],
                            'pool_type': 'LC' if event['course'] == 'L' else 'SC',
                            'time': time_text,
                            'wa_points': int(wa_points) if wa_points.isdigit() else 0,
                            'meet_date': meet_date,
                            'venue': venue,
                            'meet_name': meet_name,
                            'round_type': round_type
                        }
                        
                        all_results.append(result)
                        
                    except Exception as e:
                        print(f"Error parsing row: {e}")
                        continue
                        
        except Exception as e:
            print(f"Error scraping {event}: {e}")
            continue
    
    # Sort by date to show progression
    all_results.sort(key=lambda x: x['meet_date'])
    
    print(f"✅ Found {len(all_results)} total race results!")
    return all_results

if __name__ == "__main__":
    # Test the scraper
    results = scrape_full_swimming_history()
    
    # Save to file
    with open('full_swimming_history.json', 'w') as f:
        json.dump({
            'status': 'success',
            'data': results,
            'total_records': len(results),
            'scraped_at': datetime.now().isoformat()
        }, f, indent=2)
    
    print(f"Saved {len(results)} records to full_swimming_history.json")
    
    # Show sample of 50m Freestyle progression
    freestyle_50 = [r for r in results if r['stroke'] == 'Freestyle' and r['distance'] == 50]
    if freestyle_50:
        print(f"\\n🏊‍♀️ 50m Freestyle progression ({len(freestyle_50)} races):")
        for race in freestyle_50[:10]:  # Show first 10
            print(f"  {race['meet_date']}: {race['time']} ({race['pool_type']}) at {race['venue']}")
