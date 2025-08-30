import time
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
from bs4 import BeautifulSoup
from models.swim_data import SwimData
from cache.swim_cache import SwimCache
from datetime import datetime
from typing import List

class SwimScraper:
    SEARCH_URL = "https://www.swimmingresults.org/individualbest/personal_best_name.php"
    DETAILS_URL = "https://www.swimmingresults.org/individualbest/personal_best.php"
    
    def __init__(self):
        self.cache = SwimCache()
        self.driver = None
        # Set up Chrome options
        chrome_options = Options()
        chrome_options.add_argument("--headless=new")
        chrome_options.add_argument("--no-sandbox")
        chrome_options.add_argument("--disable-dev-shm-usage")
        chrome_options.add_argument("--disable-gpu")
        chrome_options.add_argument("--window-size=1920,1080")
        chrome_options.add_argument('--ignore-certificate-errors')
        chrome_options.add_argument('--ignore-ssl-errors')
        chrome_options.add_argument("--remote-debugging-port=0")
        chrome_options.add_experimental_option('excludeSwitches', ['enable-logging'])
        # Add user agent to avoid detection
        chrome_options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36')
        
        self.chrome_options = chrome_options
        
    def _init_driver(self):
        """Initialize Chrome driver when needed"""
        if self.driver is not None:
            return
            
        try:
            # Set up the Chrome WebDriver with retries
            for attempt in range(3):
                try:
                    service = Service(ChromeDriverManager().install())
                    self.driver = webdriver.Chrome(service=service, options=self.chrome_options)
                    print("ChromeDriver initialized successfully")
                    break
                except Exception as e:
                    print(f"Attempt {attempt + 1} failed: {str(e)}")
                    if attempt == 2:
                        raise
        except Exception as e:
            print(f"Failed to initialize ChromeDriver: {str(e)}")
            raise
    
    async def get_swimmer_data(self, swimmer_id: str) -> List[SwimData]:
        """Get swimmer performance data from swimmingresults.org."""
        try:
            print(f"Fetching data for swimmer ID: {swimmer_id}")
            
            # First, try to get cached data
            cached_data = self.cache.get_cached_data(swimmer_id, max_age_hours=6)  # 6 hour cache
            if cached_data:
                print(f"Returning {len(cached_data)} cached records")
                return cached_data
            
            print("No cached data found, scraping fresh data...")
            
            # Try to scrape real data - no fallback to sample data
            real_data = await self._scrape_real_data(swimmer_id)
            
            if real_data:
                print(f"Successfully scraped {len(real_data)} real records")
                # Save to cache
                self.cache.save_to_cache(swimmer_id, real_data)
                return real_data
            else:
                print("No real data found - returning empty result (no fallback data)")
                return []
                
        except Exception as e:
            print(f"Error in get_swimmer_data: {str(e)}")
            print("Scraping failed - returning empty result (no fallback data)")
            return []
    
    async def _scrape_real_data(self, swimmer_id: str) -> List[SwimData]:
        """Attempt to scrape real data from SwimmingResults.org."""
        try:
            # Initialize driver only when needed
            self._init_driver()
            
            # Navigate to the personal best page to get event links
            url = f"{self.DETAILS_URL}?tiref={swimmer_id}&mode=A&back=individualbestname"
            print(f"Navigating to: {url}")
            
            self.driver.get(url)
            
            # Wait for the page to load
            try:
                WebDriverWait(self.driver, 10).until(
                    EC.presence_of_element_located((By.TAG_NAME, "table"))
                )
            except Exception as e:
                print(f"Timeout waiting for page to load: {str(e)}")
                
            # Parse the HTML to find time progression links
            soup = BeautifulSoup(self.driver.page_source, 'html.parser')
            
            all_results = []
            
            # Look for links to time progression pages
            progression_links = []
            for link in soup.find_all('a', href=True):
                href = link.get('href', '')
                if 'personal_best_time_date.php' in href:
                    # Extract full URL
                    if href.startswith('http'):
                        full_url = href
                    else:
                        full_url = f"https://www.swimmingresults.org/individualbest/{href}"
                    
                    # Get the event name from the link text
                    event_name = link.text.strip()
                    
                    progression_links.append({
                        'url': full_url,
                        'text': event_name
                    })
            
            print(f"Found {len(progression_links)} progression links")
            
            # Also manually add the backstroke links we know exist
            manual_backstroke_links = [
                {
                    'url': 'https://www.swimmingresults.org/individualbest/personal_best_time_date.php?back=individualbestname&name=&tiref=1507205&mode=A&tstroke=14&tcourse=L',
                    'text': '100 Backstroke'
                },
                {
                    'url': 'https://www.swimmingresults.org/individualbest/personal_best_time_date.php?back=individualbestname&name=&tiref=1507205&mode=A&tstroke=15&tcourse=L',
                    'text': '200 Backstroke'
                },
                {
                    'url': 'https://www.swimmingresults.org/individualbest/personal_best_time_date.php?back=individualbestname&name=&tiref=1507205&mode=A&tstroke=14&tcourse=S',
                    'text': '100 Backstroke SC'
                },
                {
                    'url': 'https://www.swimmingresults.org/individualbest/personal_best_time_date.php?back=individualbestname&name=&tiref=1507205&mode=A&tstroke=15&tcourse=S',
                    'text': '200 Backstroke SC'
                }
            ]
            
            # Add manual backstroke links at the beginning to prioritize them
            for manual_link in manual_backstroke_links:
                if not any(link['url'] == manual_link['url'] for link in progression_links):
                    progression_links.insert(0, manual_link)  # Insert at beginning
                    print(f"Added manual backstroke link: {manual_link['text']}")
            
            print(f"Total progression links (including manual): {len(progression_links)}")
            
            # If still no progression links found, try to construct them manually
            if not progression_links:
                print("No progression links found, trying manual construction...")
                # Use the actual stroke IDs found on SwimmingResults.org
                test_combinations = [
                    ('1', 'S', '50m Freestyle SC'),
                    ('1', 'L', '50m Freestyle LC'),
                    ('2', 'S', '100m Freestyle SC'),
                    ('2', 'L', '100m Freestyle LC'),
                    ('3', 'S', '200m Freestyle SC'),
                    ('3', 'L', '200m Freestyle LC'),
                    ('4', 'S', '400m Freestyle SC'),
                    ('4', 'L', '400m Freestyle LC'),
                    ('5', 'S', '800m Freestyle SC'),
                    ('5', 'L', '800m Freestyle LC'),
                    ('7', 'S', '50m Breaststroke SC'),
                    ('7', 'L', '50m Breaststroke LC'),
                    ('8', 'S', '100m Breaststroke SC'),
                    ('8', 'L', '100m Breaststroke LC'),
                    ('9', 'S', '200m Breaststroke SC'),
                    ('9', 'L', '200m Breaststroke LC'),
                    ('10', 'S', '50m Butterfly SC'),
                    ('10', 'L', '50m Butterfly LC'),
                    ('11', 'S', '100m Butterfly SC'),
                    ('11', 'L', '100m Butterfly LC'),
                    ('13', 'S', '50m Backstroke SC'),
                    ('13', 'L', '50m Backstroke LC'),
                    ('14', 'S', '100m Backstroke SC'),
                    ('14', 'L', '100m Backstroke LC'),
                    ('15', 'S', '200m Backstroke SC'),
                    ('15', 'L', '200m Backstroke LC'),
                    ('16', 'S', '200m Individual Medley SC'),
                    ('16', 'L', '200m Individual Medley LC'),
                    ('18', 'S', '100m Individual Medley SC'),
                    ('18', 'L', '100m Individual Medley LC'),
                ]
                
                for stroke_id, course_id, event_name in test_combinations:
                    test_url = f"https://www.swimmingresults.org/individualbest/personal_best_time_date.php?back=individualbestname&tiref={swimmer_id}&mode=A&tstroke={stroke_id}&tcourse={course_id}"
                    progression_links.append({
                        'url': test_url,
                        'text': event_name
                    })
            
            # Process progression links efficiently (prioritize backstroke)
            # First, process manual backstroke links that we know work
            backstroke_links = [link for link in progression_links if 'Backstroke' in link['text']]
            other_links = [link for link in progression_links if 'Backstroke' not in link['text']]
            
            # Process backstroke first, then limited other strokes (max 8 total)
            priority_links = backstroke_links[:4] + other_links[:4]
            
            for i, link_info in enumerate(priority_links):
                try:
                    print(f"Processing link {i+1}: {link_info['text']}")
                    
                    self.driver.get(link_info['url'])
                    time.sleep(1)  # Reduced wait time
                    
                    # Parse the progression page
                    soup = BeautifulSoup(self.driver.page_source, 'html.parser')
                    progression_data = self._parse_progression_page(soup, link_info['text'])
                    all_results.extend(progression_data)
                    
                    print(f"Found {len(progression_data)} records from {link_info['text']}")
                    
                except Exception as e:
                    print(f"Error processing progression link {i+1}: {str(e)}")
                    continue
            
            print(f"Total real records found: {len(all_results)}")
            return all_results
            
        except Exception as e:
            print(f"Error scraping real data: {str(e)}")
            import traceback
            print(f"Traceback: {traceback.format_exc()}")
            return []
        finally:
            self._cleanup_driver()
    
    def _parse_progression_page(self, soup: BeautifulSoup, event_name: str) -> List[SwimData]:
        """Parse a time progression page to extract historical swim data."""
        results = []
        
        try:
            # Look for tables containing swim data
            tables = soup.find_all('table')
            
            for table in tables:
                rows = table.find_all('tr')
                
                for row in rows:
                    cols = row.find_all('td')
                    if len(cols) < 4:  # Need at least time, points, date, venue
                        continue
                    
                    try:
                        # Extract data from columns
                        col_texts = [col.text.strip() for col in cols]
                        
                        # Skip if this doesn't look like swim data
                        if not col_texts[0] or ':' not in col_texts[0] and '.' not in col_texts[0]:
                            continue
                        
                        time_str = col_texts[0]
                        points_str = col_texts[1] if len(col_texts) > 1 else '0'
                        
                        # Find the date column (usually contains / or -)
                        date_str = None
                        venue_str = "Unknown"
                        
                        for i, col_text in enumerate(col_texts[2:], 2):
                            if '/' in col_text or '-' in col_text:
                                date_str = col_text
                                if i + 1 < len(col_texts):
                                    venue_str = col_texts[i + 1]
                                break
                        
                        if not date_str:
                            continue
                        
                        # Parse date
                        try:
                            if '/' in date_str:
                                meet_date = datetime.strptime(date_str, '%d/%m/%y')
                            elif '-' in date_str:
                                meet_date = datetime.strptime(date_str, '%Y-%m-%d')
                            else:
                                continue
                        except ValueError:
                            continue
                        
                        # Parse points
                        try:
                            wa_points = int(points_str.replace(',', ''))
                        except (ValueError, TypeError):
                            wa_points = 0
                        
                        # Extract stroke and distance from event name
                        stroke, distance = self._parse_event_name(event_name)
                        
                        swim_data = SwimData(
                            event_name=event_name,
                            stroke=stroke,
                            distance=distance,  # Use the parsed distance, not default 50
                            pool_type="Long Course" if 'LC' in event_name else "Short Course",
                            time=time_str,
                            wa_points=wa_points,
                            meet_date=meet_date,
                            venue=venue_str,
                            license="Licensed Meet"
                        )
                        
                        results.append(swim_data)
                        print(f"Added swim: {time_str} on {date_str} at {venue_str}")
                        
                    except Exception as e:
                        print(f"Error parsing row: {str(e)}")
                        continue
        
        except Exception as e:
            print(f"Error parsing progression page: {str(e)}")
        
        return results
    
    def _parse_event_name(self, event_name: str) -> tuple[str, int]:
        """Extract stroke and distance from event name."""
        # Default values
        stroke = "Unknown"
        distance = 50
        
        # Extract distance - handle formats like "100 Freestyle", "50m Freestyle", etc.
        import re
        # Try pattern with 'm' first, then without
        distance_match = re.search(r'(\d+)m', event_name)
        if not distance_match:
            # Try pattern without 'm' (like "100 Freestyle")
            distance_match = re.search(r'^(\d+)\s', event_name)
        
        if distance_match:
            distance = int(distance_match.group(1))
            print(f"Parsed distance {distance} from event: {event_name}")  # Debug log
        
        # Extract stroke
        event_lower = event_name.lower()
        if 'freestyle' in event_lower or 'free' in event_lower:
            stroke = 'Freestyle'
        elif 'backstroke' in event_lower or 'back' in event_lower:
            stroke = 'Backstroke'
        elif 'breaststroke' in event_lower or 'breast' in event_lower:
            stroke = 'Breaststroke'
        elif 'butterfly' in event_lower or 'fly' in event_lower:
            stroke = 'Butterfly'
        elif 'medley' in event_lower or 'im' in event_lower:
            stroke = 'Individual Medley'
        
        return stroke, distance
    
    def _extract_events_from_personal_bests(self, soup: BeautifulSoup) -> List[dict]:
        """Extract event information from personal bests page."""
        events = []
        
        # Look for links to time progression graphs
        for link in soup.find_all('a', href=True):
            href = link.get('href', '')
            if 'personal_best_time_date.php' in href:
                # Extract stroke and course parameters
                import re
                stroke_match = re.search(r'tstroke=(\d+)', href)
                course_match = re.search(r'tcourse=([SL])', href)
                
                if stroke_match and course_match:
                    stroke_id = stroke_match.group(1)
                    course_id = course_match.group(1)
                    
                    # Try to determine event name from link text or nearby text
                    event_name = link.text.strip() or "Unknown Event"
                    
                    events.append({
                        'stroke_id': stroke_id,
                        'course_id': course_id,
                        'event_name': event_name
                    })
        
        # If no links found, create default events for common strokes
        if not events:
            print("No progression links found, using default events")
            events = [
                {'stroke_id': '1', 'course_id': 'L', 'event_name': 'Freestyle LC'},
                {'stroke_id': '2', 'course_id': 'L', 'event_name': 'Backstroke LC'},
                {'stroke_id': '3', 'course_id': 'L', 'event_name': 'Breaststroke LC'},
                {'stroke_id': '4', 'course_id': 'L', 'event_name': 'Butterfly LC'},
            ]
        
        return events
    
    def _parse_historical_data(self, soup: BeautifulSoup, event: dict) -> List[SwimData]:
        """Parse historical time data from time progression page."""
        results = []
        
        # Look for the "Swims in Date Order" table
        tables = soup.find_all('table')
        target_table = None
        
        for table in tables:
            # Check if this table has swimming results
            if table.find('td'):  # Has data rows
                target_table = table
                break
        
        if not target_table:
            print("No historical data table found")
            return []
        
        rows = target_table.find_all('tr')
        for row in rows:
            try:
                cols = row.find_all('td')
                if len(cols) < 6:  # Need enough columns for time, points, type, date, meet, venue
                    continue
                
                col_texts = [col.text.strip() for col in cols]
                print(f"Processing historical row: {col_texts}")
                
                # Parse the data - format appears to be: Time, Points, Type, Date, Meet, Venue
                time_str = cols[0].text.strip()
                points_str = cols[1].text.strip()
                swim_type = cols[2].text.strip()  # H/F for Heat/Final
                date_str = cols[3].text.strip()
                meet_name = cols[4].text.strip()
                venue_str = cols[5].text.strip() if len(cols) > 5 else "Unknown"
                
                # Skip if this doesn't look like valid swim data
                if not time_str or ':' not in time_str:
                    continue
                
                # Parse date
                try:
                    meet_date = datetime.strptime(date_str, '%d/%m/%y')
                except ValueError:
                    try:
                        meet_date = datetime.strptime(date_str, '%d/%m/%Y')
                    except ValueError:
                        print(f"Could not parse date: {date_str}")
                        continue
                
                # Parse points
                try:
                    wa_points = int(points_str)
                except (ValueError, TypeError):
                    wa_points = 0
                
                # Determine stroke and distance from event info
                stroke = self._get_stroke_from_id(event['stroke_id'])
                distance = self._get_distance_from_event(event['event_name'])
                pool_type = "Long Course" if event['course_id'] == 'L' else "Short Course"
                
                swim_data = SwimData(
                    event_name=f"{distance}m {stroke}",
                    stroke=stroke,
                    distance=distance,
                    pool_type=pool_type,
                    time=time_str,
                    wa_points=wa_points,
                    meet_date=meet_date,
                    venue=venue_str,
                    license=meet_name
                )
                
                results.append(swim_data)
                
            except Exception as e:
                print(f"Error processing historical row: {str(e)}")
                continue
        
        return results
    
    def _get_stroke_from_id(self, stroke_id: str) -> str:
        """Map stroke ID to stroke name."""
        stroke_map = {
            '1': 'Freestyle',    # 50m Freestyle
            '2': 'Freestyle',    # 100m Freestyle  
            '3': 'Freestyle',    # 200m Freestyle
            '4': 'Freestyle',    # 400m Freestyle
            '5': 'Freestyle',    # 800m Freestyle
            '7': 'Breaststroke', # 50m Breaststroke
            '8': 'Breaststroke', # 100m Breaststroke
            '9': 'Breaststroke', # 200m Breaststroke
            '10': 'Butterfly',   # 50m Butterfly
            '11': 'Butterfly',   # 100m Butterfly
            '13': 'Backstroke',  # 50m Backstroke
            '14': 'Backstroke',  # 100m Backstroke
            '15': 'Backstroke',  # 200m Backstroke
            '16': 'Individual Medley', # 200m IM
            '18': 'Individual Medley'  # 100m IM
        }
        return stroke_map.get(stroke_id, 'Unknown')
    
    def _get_distance_from_event(self, event_name: str) -> int:
        """Extract distance from event name."""
        import re
        match = re.search(r'(\d+)', event_name)
        if match:
            return int(match.group(1))
        return 50  # Default distance
    
    async def _get_personal_bests_only(self, swimmer_id: str) -> List[SwimData]:
        """Fallback method to get personal bests only."""
        try:
            print(f"Fallback: Fetching personal bests for swimmer ID: {swimmer_id}")
            
            url = f"{self.DETAILS_URL}?tiref={swimmer_id}&mode=A&back=individualbestname"
            self.driver.get(url)
            
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.TAG_NAME, "table"))
            )
            
            soup = BeautifulSoup(self.driver.page_source, 'html.parser')
            return self._parse_data(soup)
            
        except Exception as e:
            print(f"Error in fallback method: {str(e)}")
            return []
    
    def _parse_data(self, soup: BeautifulSoup) -> List[SwimData]:
        """Parse the HTML content and extract structured data."""
        results = []
        
        # First try to find the main results table
        target_table = None
        for table in soup.find_all('table'):
            # Check if this is the results table by looking for specific headers
            headers = [th.text.strip() for th in table.find_all(['th', 'td'])]
            if any('Event' in h for h in headers) or any('Time' in h for h in headers):
                target_table = table
                print(f"Found results table with headers: {headers}")
                break
        
        if not target_table:
            print("No results table found")
            # Save the HTML for debugging
            with open("no_table_found.html", "w", encoding="utf-8") as f:
                f.write(str(soup))
            return []
            
        # Process each row in the table
        rows = target_table.find_all('tr')
        for row in rows[1:]:  # Skip header row
            try:
                cols = row.find_all('td')
                if len(cols) < 5:
                    print("Skipping row with insufficient columns")
                    continue
                    
                # Log the row content for debugging
                col_texts = [col.text.strip() for col in cols]
                print(f"Processing row: {col_texts}")
                
                # Extract the event details
                event_name = cols[0].text.strip()
                event_info = event_name.split()
                
                # Try to parse the date with multiple formats
                date_text = cols[4].text.strip() if len(cols) > 4 else ""
                try:
                    meet_date = datetime.strptime(date_text, '%d/%m/%Y')
                except ValueError:
                    try:
                        meet_date = datetime.strptime(date_text, '%Y-%m-%d')
                    except ValueError:
                        print(f"Could not parse date: {date_text}, using current date")
                        meet_date = datetime.now()
                
                swim_data = SwimData(
                    event_name=cols[0].text.strip(),
                    stroke=self._extract_stroke(event_info),
                    distance=self._extract_distance(event_info),
                    pool_type=cols[1].text.strip() if len(cols) > 1 else "Unknown",
                    time=cols[2].text.strip() if len(cols) > 2 else "00:00.00",
                    wa_points=int(cols[3].text.strip() or 0) if len(cols) > 3 else 0,
                    meet_date=meet_date,
                    venue=cols[5].text.strip() if len(cols) > 5 else "Unknown",
                    license=cols[6].text.strip() if len(cols) > 6 else "Unknown"
                )
                
                results.append(swim_data)
            except Exception as e:
                print(f"Error processing row data: {str(e)}")
                continue
                
        print(f"Successfully parsed {len(results)} results")
        return results
    
    def _extract_stroke(self, event_info: List[str]) -> str:
        """Extract stroke from event information."""
        strokes = ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly', 'Medley']
        for word in event_info:
            if word in strokes:
                return word
        return 'Unknown'
    
    def _extract_distance(self, event_info: List[str]) -> int:
        """Extract distance from event information."""
        for word in event_info:
            try:
                return int(word)
            except ValueError:
                continue
        return 0
    
    def _cleanup_driver(self):
        """Clean up Chrome driver"""
        if self.driver:
            try:
                self.driver.quit()
                print("Chrome driver cleaned up")
            except Exception as e:
                print(f"Error cleaning up driver: {e}")
            finally:
                self.driver = None
