import json

with open('../frontend/public/swimming-data.json', 'r') as f:
    response = json.load(f)

# Extract the data array
data = response['data'] if 'data' in response else response

# Check 200m data for all strokes
strokes = ['Freestyle', 'Backstroke', 'Breaststroke', 'Butterfly']
for stroke in strokes:
    stroke_200m = [r for r in data if r['distance'] == 200 and r['stroke'] == stroke]
    if stroke_200m:
        print(f'\n🏊‍♀️ 200m {stroke}: {len(stroke_200m)} records')
        for r in stroke_200m[:3]:  # Show first 3 records
            pool_type = 'SC' if r['pool_type'] == 'SC' else 'LC'
            print(f'  {r["meet_date"]}: {r["time"]} ({pool_type})')
    else:
        print(f'\n❌ 200m {stroke}: No records found')

print(f'\nTotal records in database: {len(data)}')
