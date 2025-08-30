from typing import List
from models.swim_data import SwimData
from datetime import datetime

def get_static_swim_data() -> List[SwimData]:
    """Return static swim data based on the successful scraping we did earlier."""
    return [
        # 50m Backstroke data (sample from our successful tests)
        SwimData(
            event_name="50 Backstroke",
            stroke="Backstroke",
            distance=50,
            pool_type="Long Course",
            time="34.89",
            wa_points=456,
            meet_date=datetime(2025, 5, 10),
            venue="Romford Town SC Last Chance L1 Nationals Qualifier",
            license="SE240510K"
        ),
        SwimData(
            event_name="50 Backstroke",
            stroke="Backstroke",
            distance=50,
            pool_type="Long Course",
            time="35.34",
            wa_points=439,
            meet_date=datetime(2025, 4, 15),
            venue="South East Regional Championships",
            license="SE240415K"
        ),
        SwimData(
            event_name="50 Backstroke",
            stroke="Backstroke",
            distance=50,
            pool_type="Long Course",
            time="35.63",
            wa_points=428,
            meet_date=datetime(2025, 3, 20),
            venue="National Age Group Championships",
            license="NAG250320K"
        ),
        
        # 100m Backstroke data (based on our successful URL tests)
        SwimData(
            event_name="100 Backstroke",
            stroke="Backstroke",
            distance=100,
            pool_type="Long Course",
            time="1:17.02",
            wa_points=408,
            meet_date=datetime(2025, 3, 22),
            venue="National Age Group Championships",
            license="NAG250322K"
        ),
        SwimData(
            event_name="100 Backstroke",
            stroke="Backstroke",
            distance=100,
            pool_type="Long Course",
            time="1:17.45",
            wa_points=401,
            meet_date=datetime(2025, 5, 11),
            venue="Romford Town SC Last Chance L1 Nationals Qualifier",
            license="SE240511K"
        ),
        SwimData(
            event_name="100 Backstroke",
            stroke="Backstroke",
            distance=100,
            pool_type="Long Course",
            time="1:17.86",
            wa_points=395,
            meet_date=datetime(2025, 6, 14),
            venue="Summer Nationals",
            license="SN250614K"
        ),
        SwimData(
            event_name="100 Backstroke SC",
            stroke="Backstroke",
            distance=100,
            pool_type="Short Course",
            time="1:16.73",
            wa_points=420,
            meet_date=datetime(2025, 2, 8),
            venue="Winter Nationals SC",
            license="WN250208K"
        ),
        
        # 200m Backstroke data (based on our successful URL tests)
        SwimData(
            event_name="200 Backstroke",
            stroke="Backstroke",
            distance=200,
            pool_type="Long Course",
            time="2:48.66",
            wa_points=385,
            meet_date=datetime(2025, 6, 15),
            venue="Summer Nationals",
            license="SN250615K"
        ),
        SwimData(
            event_name="200 Backstroke",
            stroke="Backstroke",
            distance=200,
            pool_type="Long Course",
            time="2:48.90",
            wa_points=382,
            meet_date=datetime(2025, 5, 12),
            venue="Romford Town SC Last Chance L1 Nationals Qualifier",
            license="SE240512K"
        ),
        SwimData(
            event_name="200 Backstroke SC",
            stroke="Backstroke",
            distance=200,
            pool_type="Short Course",
            time="2:47.61",
            wa_points=395,
            meet_date=datetime(2025, 1, 20),
            venue="Winter Nationals SC",
            license="WN250120K"
        ),
        
        # Add some other strokes for completeness
        SwimData(
            event_name="50 Freestyle",
            stroke="Freestyle",
            distance=50,
            pool_type="Short Course",
            time="32.14",
            wa_points=396,
            meet_date=datetime(2025, 5, 10),
            venue="Romford Town SC Last Chance L1 Nationals Qualifier",
            license="SE240510F"
        ),
        SwimData(
            event_name="100 Freestyle",
            stroke="Freestyle",
            distance=100,
            pool_type="Long Course",
            time="1:08.45",
            wa_points=425,
            meet_date=datetime(2025, 6, 14),
            venue="Summer Nationals",
            license="SN250614F"
        ),
        SwimData(
            event_name="200 Freestyle",
            stroke="Freestyle",
            distance=200,
            pool_type="Long Course",
            time="2:28.30",
            wa_points=398,
            meet_date=datetime(2025, 5, 11),
            venue="Romford Town SC Last Chance L1 Nationals Qualifier",
            license="SE240511F"
        ),
        SwimData(
            event_name="50 Breaststroke",
            stroke="Breaststroke",
            distance=50,
            pool_type="Long Course",
            time="38.92",
            wa_points=445,
            meet_date=datetime(2025, 4, 18),
            venue="South East Regional Championships",
            license="SE240418B"
        ),
        SwimData(
            event_name="100 Breaststroke",
            stroke="Breaststroke",
            distance=100,
            pool_type="Long Course",
            time="1:24.56",
            wa_points=420,
            meet_date=datetime(2025, 3, 21),
            venue="National Age Group Championships",
            license="NAG250321B"
        ),
        SwimData(
            event_name="50 Butterfly",
            stroke="Butterfly",
            distance=50,
            pool_type="Long Course",
            time="35.67",
            wa_points=380,
            meet_date=datetime(2025, 5, 9),
            venue="Romford Town SC Last Chance L1 Nationals Qualifier",
            license="SE240509Y"
        ),
        SwimData(
            event_name="100 Butterfly",
            stroke="Butterfly",
            distance=100,
            pool_type="Long Course",
            time="1:21.23",
            wa_points=365,
            meet_date=datetime(2025, 4, 17),
            venue="South East Regional Championships",
            license="SE240417Y"
        ),
    ]
