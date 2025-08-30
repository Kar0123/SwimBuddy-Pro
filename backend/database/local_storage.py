import json
import os
from datetime import datetime
from typing import List, Dict
from models.swim_data import SwimData

class LocalStorageClient:
    def __init__(self):
        self.data_dir = os.path.join(os.path.dirname(__file__), '..', 'data')
        os.makedirs(self.data_dir, exist_ok=True)
    
    async def store_swimmer_data(self, swimmer_id: str, swim_data: List[SwimData]):
        """Store swimmer data in local JSON file with timestamp."""
        data_dict = {
            'last_updated': datetime.now().isoformat(),
            'performances': [data.to_dict() for data in swim_data]
        }
        
        # Save current data with proper JSON serialization
        data_dict = {
            'last_updated': datetime.now().isoformat(),
            'performances': [data.model_dump(mode='json') for data in swim_data]
        }
        
        current_file = os.path.join(self.data_dir, f'{swimmer_id}.json')
        with open(current_file, 'w') as f:
            json.dump(data_dict, f, indent=2)
            
        # Save to history
        history_dir = os.path.join(self.data_dir, f'{swimmer_id}_history')
        os.makedirs(history_dir, exist_ok=True)
        history_file = os.path.join(history_dir, f'{datetime.now().strftime("%Y%m%d_%H%M%S")}.json')
        with open(history_file, 'w') as f:
            json.dump(data_dict, f, indent=2)
    
    async def get_swimmer_history(self, swimmer_id: str) -> dict:
        """Retrieve swimmer's historical data from local storage."""
        history_dir = os.path.join(self.data_dir, f'{swimmer_id}_history')
        history_data = []
        
        if os.path.exists(history_dir):
            for filename in sorted(os.listdir(history_dir)):
                if filename.endswith('.json'):
                    with open(os.path.join(history_dir, filename), 'r') as f:
                        history_data.append(json.load(f))
        
        return {
            'swimmer_id': swimmer_id,
            'history': history_data
        }
