# Astrologize API Integration

This project now integrates with the Astrologize API to get real planetary positions for any given date, time, and location.

## API Endpoint

The external API endpoint is: `https://alchm-backend.onrender.com/astrologize`

> **Important Note:** The Astrologize API uses 0-indexed month numbering (0-11 for January-December). This is similar to JavaScript's Date object:
> - January = 0
> - February = 1
> - ...
> - June = 5
> - ...
> - December = 11
>
> When manually providing month values, remember to use the month number minus 1.

## New Features

### 1. Astrologize API Client (`lib/astrologize-api.ts`)
- `fetchPlanetaryPositions()` - Fetches planetary positions from the Astrologize API
- `extractPlanetaryPositions()` - Extracts and processes planetary data from the API response
- `extractAscendant()` - Gets the rising sign (Ascendant) which determines the houses
- `extractMidheaven()` - Gets the Midheaven (MC) position
- `parsePlanetaryPosition()` - Formats individual planet data
- `getCurrentDateTimeLocation()` - Gets current date/time with default location

### 2. Planetary Positions API Route (`app/api/planetary-positions/route.ts`)
- **GET** `/api/planetary-positions` - Returns current planetary positions
- **POST** `/api/planetary-positions` - Returns positions for specific date/time

Example POST request:
```json
{
  "year": 2025,
  "month": 5,
  "date": 1,
  "hour": 16,
  "minute": 20,
  "latitude": 40.7498,
  "longitude": -73.7976
}
```

### 3. Enhanced Planetary Agent (`app/api/planetary-agent/route.ts`)
The planetary agent now supports real-time positions:

```json
{
  "planet": "Mars",
  "question": "What energy do you bring today?",
  "useCurrentPosition": true
}
```

### 4. React Hook (`hooks/use-planetary-positions.ts`)
Use in your React components:

```tsx
import { usePlanetaryPositions } from '@/hooks/use-planetary-positions'

function MyComponent() {
  // Get current positions
  const { data, loading, error, ascendant, midheaven } = usePlanetaryPositions()
  
  // Get positions for specific date
  const { data: birthChart } = usePlanetaryPositions({
    year: 2025,
    month: 5,
    date: 1,
    hour: 16,
    minute: 20,
    latitude: 40.7498,
    longitude: -73.7976
  })
  
  // Auto-refresh every minute
  const { data: livePositions } = usePlanetaryPositions({
    autoRefresh: true,
    refreshInterval: 60000 // 1 minute
  })
  
  if (loading) return <div>Loading planetary positions...</div>
  if (error) return <div>Error: {error.message}</div>
  
  return (
    <div>
      <div className="chart-angles">
        <div className="ascendant">
          Rising Sign: {ascendant ? `${ascendant.sign} ${ascendant.fullDegree}` : 'Unknown'}
        </div>
        <div className="midheaven">
          Midheaven: {midheaven ? `${midheaven.sign} ${midheaven.fullDegree}` : 'Unknown'}
        </div>
      </div>
      
      <div className="planets">
        {data?.planets.map(planet => (
          <div key={planet.planet}>
            {planet.planet}: {planet.fullDegree} {planet.sign}
            {planet.retrograde && ' (Retrograde)'}
            {planet.dignity && ` - ${planet.dignity}`}
          </div>
        ))}
      </div>
    </div>
  )
}
```

## Understanding Planetary Positions

### Zodiac Signs and Degrees

Each zodiac sign occupies 30° of the 360° zodiac wheel:

- Aries: 0-30°
- Taurus: 30-60°
- Gemini: 60-90°
- Cancer: 90-120°
- Leo: 120-150°
- Virgo: 150-180°
- Libra: 180-210°
- Scorpio: 210-240°
- Sagittarius: 240-270°
- Capricorn: 270-300°
- Aquarius: 300-330°
- Pisces: 330-360°

The API returns the absolute position (0-360°), which we convert to show the correct degrees within each sign (0-30°).

### Ascendant (Rising Sign) and Midheaven (MC)

#### Ascendant
The Ascendant or Rising Sign is the zodiac sign that was rising on the eastern horizon at the time and place of birth. It's crucial in astrology as it:

1. Determines the layout of the houses in the chart
2. Represents your outward personality and how others perceive you
3. Is considered as important as your Sun and Moon signs

The Ascendant changes approximately every 2 hours, making the time and location of birth critical for accurate calculations.

#### Midheaven (MC)
The Midheaven (Medium Coeli or MC) is the highest point in the chart, representing the point where the ecliptic intersects with the local meridian. It's important because:

1. It represents your public image, career, and reputation
2. It's the cusp of the 10th house in most house systems
3. It indicates your life direction and aspirations

The Midheaven and Ascendant together form the primary angles of the chart and are essential for accurate house division.

## Testing

We've created test scripts to verify the API integration:

### 1. Quick Test
Run a quick test to check current planetary positions:

```bash
yarn test:planets
```

This script will display current planetary positions from the external API, including the Ascendant and Midheaven.

### 2. Direct API Test

```bash
curl -X POST https://alchm-backend.onrender.com/astrologize \
  -H "Content-Type: application/json" \
  -d '{
    "year": 2025,
    "month": 6,
    "date": 1,
    "hour": 16,
    "minute": 20,
    "latitude": 40.7498,
    "longitude": -73.7976
  }'
```

## API Response Format

The Astrologize API returns data in the following format:
```json
{
  "astrology_info": {
    "tropical": {
      "_celestialBodies": {
        "sun": {
          "Sign": { "label": "Cancer" },
          "ChartPosition": {
            "Ecliptic": { "DecimalDegrees": 100.1 }
          },
          "isRetrograde": false
        },
        "moon": {
          "Sign": { "label": "Virgo" },
          "ChartPosition": {
            "Ecliptic": { "DecimalDegrees": 177.87 }
          },
          "isRetrograde": false
        },
        // ... more planets
      },
      "_ascendant": {
        "Sign": { "label": "Libra" },
        "ChartPosition": {
          "Ecliptic": { "DecimalDegrees": 191.86 }
        }
      },
      "_midheaven": {
        "Sign": { "label": "Cancer" },
        "ChartPosition": {
          "Ecliptic": { "DecimalDegrees": 108.68 }
        }
      },
      "_houses": [ ... ],
      "_aspects": { "aspects": [ ... ] }
    },
    "birth_info": {
      "year": 2025,
      "month": 6,
      "date": 1,
      "hour": 13,
      "minute": 7,
      "latitude": 40.7498,
      "longitude": -73.7976
    }
  }
}
```

Our API endpoints transform this into a cleaner format:
```json
{
  "success": true,
  "timestamp": "2024-06-01T17:06:27.841Z",
  "location": {
    "latitude": 40.7498,
    "longitude": -73.7976
  },
  "dateTime": {
    "year": 2025,
    "month": 6,
    "date": 1,
    "hour": 13,
    "minute": 7
  },
  "ascendant": {
    "sign": "Libra",
    "degree": 11,
    "minute": 51,
    "fullDegree": "11°51'"
  },
  "midheaven": {
    "sign": "Cancer",
    "degree": 18,
    "minute": 40,
    "fullDegree": "18°40'"
  },
  "planets": [
    {
      "planet": "Sun",
      "sign": "Cancer",
      "degree": 10,
      "fullDegree": "10°07'",
      "retrograde": false,
      "dignity": "domicile"
    },
    {
      "planet": "Moon",
      "sign": "Virgo",
      "degree": 27,
      "fullDegree": "27°57'",
      "retrograde": false,
      "dignity": "fall"
    }
    // ... more planets
  ]
}
```

## Error Handling

The integration includes fallback mechanisms:
- If the Astrologize API is unavailable, the system falls back to simplified calculations
- All API calls include proper error handling and logging
- The React hook provides loading and error states

## Future Enhancements

Consider adding:
1. Caching to reduce API calls
2. Batch requests for multiple dates
3. WebSocket support for real-time updates
4. More detailed house and aspect interpretations
5. Extract all houses using the Ascendant as a reference point 