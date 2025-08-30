import firebase_admin
from firebase_admin import credentials, firestore
from models.swim_data import SwimData
from typing import List
import json
import os
from datetime import datetime

class FirebaseClient:
    def __init__(self):
        # Initialize Firebase Admin SDK
        # Note: You'll need to add your Firebase credentials json file
        cred = credentials.Certificate("firebase-credentials.json")
        try:
            firebase_admin.initialize_app(cred)
        except ValueError:
            # App already initialized
            pass
        
        self.db = firestore.client()
    
    async def store_swimmer_data(self, swimmer_id: str, swim_data: List[SwimData]):
        """Store swimmer data in Firestore with timestamp."""
        swimmer_ref = self.db.collection('swimmers').document(swimmer_id)
        
        # Convert swim data to dict format
        data_dict = {
            'last_updated': datetime.now(),
            'performances': [data.to_dict() for data in swim_data]
        }
        
        # Add to history collection
        history_ref = swimmer_ref.collection('history').document()
        history_ref.set(data_dict)
        
        # Update current data
        swimmer_ref.set(data_dict)
    
    async def get_swimmer_history(self, swimmer_id: str) -> dict:
        """Retrieve swimmer's historical data."""
        swimmer_ref = self.db.collection('swimmers').document(swimmer_id)
        history = swimmer_ref.collection('history').order_by('last_updated').get()
        
        return {
            'swimmer_id': swimmer_id,
            'history': [doc.to_dict() for doc in history]
        }
