#!/usr/bin/env python3

import sys
import os

# Add the backend directory to the Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from selenium import webdriver
    from selenium.webdriver.chrome.service import Service
    from selenium.webdriver.chrome.options import Options
    from webdriver_manager.chrome import ChromeDriverManager
    
    print("Testing Chrome driver initialization...")
    
    # Set up Chrome options
    chrome_options = Options()
    chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-gpu")
    chrome_options.add_argument("--window-size=1920,1080")
    
    print("Chrome options configured")
    
    # Try to create driver
    service = Service(ChromeDriverManager().install())
    print("Chrome driver manager completed")
    
    driver = webdriver.Chrome(service=service, options=chrome_options)
    print("Chrome driver created successfully!")
    
    # Test basic functionality
    driver.get("https://www.google.com")
    print(f"Successfully navigated to Google. Title: {driver.title}")
    
    driver.quit()
    print("Chrome driver test completed successfully!")
    
except Exception as e:
    print(f"Chrome driver test failed: {e}")
    import traceback
    traceback.print_exc()
