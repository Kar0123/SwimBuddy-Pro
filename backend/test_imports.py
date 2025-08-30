#!/usr/bin/env python3

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    print("Testing imports...")
    
    from data.static_data import get_static_swim_data
    print("✓ Static data imported successfully")
    
    data = get_static_swim_data()
    print(f"✓ Got {len(data)} static records")
    
    from main import app
    print("✓ App imported successfully")
    
    print("All imports successful!")
    
except Exception as e:
    print(f"✗ Error: {e}")
    import traceback
    traceback.print_exc()
