from pydantic import BaseModel
from datetime import datetime

class SwimData(BaseModel):
    event_name: str
    stroke: str
    distance: int
    pool_type: str  # SC/LC
    time: str
    wa_points: int
    meet_date: datetime
    venue: str
    license: str
    
    class Config:
        from_attributes = True
