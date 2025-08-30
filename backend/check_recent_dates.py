import json
from datetime import datetime

with open('../frontend/public/swimming-data.json', 'r') as f:
    json_data = json.load(f)

data = json_data['data']

# Get all dates and sort them
dates = [r['meet_date'] for r in data if 'meet_date' in r]
dates_sorted = sorted(dates, reverse=True)  # Most recent first

print('=== Recent Swim Dates Analysis ===')
print(f'Total records: {len(data)}')
print(f'Most recent 10 dates:')
for i, date in enumerate(dates_sorted[:10]):
    print(f'  {i+1}. {date}')

print(f'\nOldest 5 dates:')
for i, date in enumerate(sorted(dates)[:5]):
    print(f'  {i+1}. {date}')

# Check most recent swims
print(f'\n=== Most Recent Swims ===')
recent_data = sorted(data, key=lambda x: x['meet_date'], reverse=True)
for i, record in enumerate(recent_data[:5]):
    print(f'{i+1}. {record["meet_date"]}: {record["distance"]}m {record["stroke"]} - {record["time"]} ({record["pool_type"]})')
