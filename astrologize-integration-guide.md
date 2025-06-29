# Complete Guide: Astrologize API Integration

## Overview
This guide shows you how to integrate real-time astrological data using the Astrologize API in any JavaScript/TypeScript project. The API provides current planetary positions, ascendant, midheaven, and houses for any given date, time, and location.

## 1. Dependencies

### Essential Dependencies
```json
{
  "dependencies": {
    "typescript": "^5"
  }
}
```

### Optional Dependencies (for validation)
```json
{
  "dependencies": {
    "zod": "latest"
  }
}
```

### For Next.js Projects
```json
{
  "dependencies": {
    "next": "15.2.4",
    "react": "^19",
    "react-dom": "^19"
  }
}
```

## 2. Core API Client

Create `lib/astrologize-api.ts`:

```typescript
interface AstrologizeRequest {
  year: number
  month: number // 0-indexed (0=January, 11=December)
  date: number
  hour: number
  minute: number
  latitude: number
  longitude: number
}

interface PlanetPosition {
  planet: string
  sign: string
  degree: number
  minute: number
  retrograde?: boolean
  position?: number // absolute position in 360° zodiac
}

interface AscendantData {
  sign: string
  degree: number
  minute: number
  position: number
}

interface AstrologizeResponse {
  astrology_info?: {
    tropical?: {
      _celestialBodies?: Record<string, any>
      _houses?: any[]
      _aspects?: {
        aspects?: any[]
      }
      _ascendant?: {
        Sign?: { label?: string }
        ChartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
      }
      _midheaven?: {
        Sign?: { label?: string }
        ChartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
      }
    }
  }
}

// Sign boundaries in the 360° zodiac
const SIGN_BOUNDARIES = {
  "Aries": 0, "Taurus": 30, "Gemini": 60, "Cancer": 90,
  "Leo": 120, "Virgo": 150, "Libra": 180, "Scorpio": 210,
  "Sagittarius": 240, "Capricorn": 270, "Aquarius": 300, "Pisces": 330
}

// Convert absolute position to position within sign
function positionWithinSign(absolutePosition: number, sign: string): { degree: number, minute: number } {
  const signStart = SIGN_BOUNDARIES[sign] || 0
  let posInSign = absolutePosition - signStart
  
  if (posInSign < 0) posInSign += 360
  if (posInSign >= 30) posInSign = posInSign % 30
  
  const degree = Math.floor(posInSign)
  const minute = Math.floor((posInSign - degree) * 60)
  
  return { degree, minute }
}

// Main API function
export async function fetchPlanetaryPositions(params: AstrologizeRequest): Promise<AstrologizeResponse> {
  const apiUrl = 'https://alchm-backend.onrender.com/astrologize'
  
  // Validate parameters
  if (!params || typeof params !== 'object') {
    throw new Error('Invalid parameters for planetary positions')
  }
  
  const requiredFields = ['year', 'month', 'date', 'hour', 'minute', 'latitude', 'longitude']
  for (const field of requiredFields) {
    if (params[field] === undefined || params[field] === null) {
      throw new Error(`Missing required field ${field} for planetary positions`)
    }
  }
  
  try {
    console.log('Fetching planetary positions with params:', JSON.stringify(params))
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
      cache: 'no-store',
    })

    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`)
    }

    const data = await response.json()
    
    if (!data || !data.astrology_info || !data.astrology_info.tropical) {
      throw new Error('Invalid response from astrologize API')
    }
    
    return data
  } catch (error) {
    console.error('Error fetching planetary positions:', error)
    throw error
  }
}

// Extract planetary positions from API response
export function extractPlanetaryPositions(data: AstrologizeResponse): PlanetPosition[] {
  if (!data.astrology_info?.tropical?._celestialBodies) {
    return []
  }
  
  const celestialBodies = data.astrology_info.tropical._celestialBodies
  
  const planets = Object.entries(celestialBodies)
    .filter(([key]) => key !== 'all')
    .map(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        const planet = key.charAt(0).toUpperCase() + key.slice(1)
        const sign = value.Sign?.label || 'Unknown'
        const absolutePosition = value.ChartPosition?.Ecliptic?.DecimalDegrees || 0
        
        const { degree, minute } = positionWithinSign(absolutePosition, sign)
        
        return {
          planet,
          sign,
          degree,
          minute,
          retrograde: value.isRetrograde || false,
          position: absolutePosition
        }
      }
      return null
    })
    .filter((p): p is PlanetPosition => p !== null)
  
  // Sort planets in traditional order
  const planetOrder = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"]
  planets.sort((a, b) => {
    const aIndex = planetOrder.indexOf(a.planet)
    const bIndex = planetOrder.indexOf(b.planet)
    
    if (aIndex === -1 && bIndex === -1) return 0
    if (aIndex === -1) return 1
    if (bIndex === -1) return -1
    return aIndex - bIndex
  })
  
  return planets
}

// Extract ascendant (rising sign)
export function extractAscendant(data: AstrologizeResponse): AscendantData | null {
  try {
    const ascendantData = data.astrology_info?.tropical?._ascendant
    
    if (!ascendantData || !ascendantData.Sign || !ascendantData.ChartPosition?.Ecliptic?.DecimalDegrees) {
      return null
    }
    
    const sign = ascendantData.Sign.label || 'Unknown'
    const position = ascendantData.ChartPosition.Ecliptic.DecimalDegrees
    
    const { degree, minute } = positionWithinSign(position, sign)
    
    return { sign, degree, minute, position }
  } catch (error) {
    console.error('Error extracting ascendant:', error)
    return null
  }
}

// Get current date/time with default location (New York)
export function getCurrentDateTimeLocation(): AstrologizeRequest {
  const now = new Date()
  
  return {
    year: now.getFullYear(),
    month: now.getMonth(), // JavaScript months are 0-indexed (matches API)
    date: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
    latitude: 40.7128, // New York latitude (you can change this)
    longitude: -74.0060, // New York longitude (you can change this)
  }
}

// Format planetary position for display
export function parsePlanetaryPosition(planetData: PlanetPosition): {
  planet: string
  sign: string
  degree: number
  fullDegree: string
  retrograde: boolean
} {
  const minutes = planetData.minute.toString().padStart(2, '0')
  
  return {
    planet: planetData.planet,
    sign: planetData.sign,
    degree: planetData.degree,
    fullDegree: `${planetData.degree}°${minutes}'`,
    retrograde: planetData.retrograde || false,
  }
}
```

## 3. Astrological Data Utilities

Create `lib/astrological-data.ts`:

```typescript
// Planetary dignities for enhanced interpretation
export const planetaryDignities = {
  Sun: { domicile: ["Leo"], exaltation: ["Aries"], detriment: ["Aquarius"], fall: ["Libra"] },
  Moon: { domicile: ["Cancer"], exaltation: ["Taurus"], detriment: ["Capricorn"], fall: ["Scorpio"] },
  Mercury: { domicile: ["Gemini", "Virgo"], exaltation: ["Virgo"], detriment: ["Sagittarius", "Pisces"], fall: ["Pisces"] },
  Venus: { domicile: ["Taurus", "Libra"], exaltation: ["Pisces"], detriment: ["Scorpio", "Aries"], fall: ["Virgo"] },
  Mars: { domicile: ["Aries", "Scorpio"], exaltation: ["Capricorn"], detriment: ["Libra", "Taurus"], fall: ["Cancer"] },
  Jupiter: { domicile: ["Sagittarius", "Pisces"], exaltation: ["Cancer"], detriment: ["Gemini", "Virgo"], fall: ["Capricorn"] },
  Saturn: { domicile: ["Capricorn", "Aquarius"], exaltation: ["Libra"], detriment: ["Cancer", "Leo"], fall: ["Aries"] },
  Uranus: { domicile: ["Aquarius"], exaltation: ["Scorpio"], detriment: ["Leo"], fall: ["Taurus"] },
  Neptune: { domicile: ["Pisces"], exaltation: ["Cancer"], detriment: ["Virgo"], fall: ["Capricorn"] },
  Pluto: { domicile: ["Scorpio"], exaltation: ["Leo"], detriment: ["Taurus"], fall: ["Aquarius"] },
}

export function getPlanetaryDignity(planet: string, sign: string): string {
  const dignities = planetaryDignities[planet as keyof typeof planetaryDignities]
  
  if (!dignities) return "peregrine"
  
  if (dignities.domicile.includes(sign)) return "domicile"
  if (dignities.exaltation.includes(sign)) return "exaltation"
  if (dignities.detriment.includes(sign)) return "detriment"
  if (dignities.fall.includes(sign)) return "fall"
  return "peregrine"
}

export function getRulingPlanet(sign: string): string {
  const rulerMap: Record<string, string> = {
    Aries: "Mars", Taurus: "Venus", Gemini: "Mercury", Cancer: "Moon",
    Leo: "Sun", Virgo: "Mercury", Libra: "Venus", Scorpio: "Mars",
    Sagittarius: "Jupiter", Capricorn: "Saturn", Aquarius: "Saturn", Pisces: "Jupiter",
  }
  return rulerMap[sign] || "Unknown"
}
```

## 4. Basic Usage Examples

### Simple Current Moment Query
```typescript
import { 
  fetchPlanetaryPositions, 
  getCurrentDateTimeLocation, 
  extractPlanetaryPositions,
  extractAscendant,
  parsePlanetaryPosition 
} from './lib/astrologize-api'

async function getCurrentAstrology() {
  try {
    // Get current date/time with default location
    const params = getCurrentDateTimeLocation()
    
    // Fetch data from API
    const astroData = await fetchPlanetaryPositions(params)
    
    // Extract planetary positions
    const planets = extractPlanetaryPositions(astroData)
    const ascendant = extractAscendant(astroData)
    
    console.log('Current Planetary Positions:')
    planets.forEach(planet => {
      const formatted = parsePlanetaryPosition(planet)
      const retrograde = formatted.retrograde ? ' (R)' : ''
      console.log(`${formatted.planet}: ${formatted.fullDegree} ${formatted.sign}${retrograde}`)
    })
    
    if (ascendant) {
      console.log(`Ascendant: ${ascendant.degree}°${ascendant.minute.toString().padStart(2, '0')}' ${ascendant.sign}`)
    }
    
    return { planets, ascendant }
  } catch (error) {
    console.error('Error getting astrology data:', error)
    throw error
  }
}

// Usage
getCurrentAstrology()
```

### Custom Date, Time, and Location
```typescript
async function getAstrologyForDateTime() {
  try {
    const customParams = {
      year: 2025,
      month: 5, // June (0-indexed, so 5 = June)
      date: 15,
      hour: 14,
      minute: 30,
      latitude: 51.5074, // London
      longitude: -0.1278
    }
    
    const astroData = await fetchPlanetaryPositions(customParams)
    const planets = extractPlanetaryPositions(astroData)
    
    return planets
  } catch (error) {
    console.error('Error:', error)
    throw error
  }
}
```

### Enhanced with Dignity Information
```typescript
import { getPlanetaryDignity } from './lib/astrological-data'

async function getEnhancedAstrology() {
  const params = getCurrentDateTimeLocation()
  const astroData = await fetchPlanetaryPositions(params)
  const planets = extractPlanetaryPositions(astroData)
  
  const enhancedPlanets = planets.map(planet => {
    const formatted = parsePlanetaryPosition(planet)
    const dignity = getPlanetaryDignity(planet.planet, planet.sign)
    
    return {
      ...formatted,
      dignity,
      strength: dignity === 'domicile' || dignity === 'exaltation' ? 'strong' : 
                dignity === 'detriment' || dignity === 'fall' ? 'weak' : 'neutral'
    }
  })
  
  return enhancedPlanets
}
```

## 5. Test Script

Create `test-astrology.js` to verify everything works:

```javascript
// Simple test script - run with: node test-astrology.js

async function testAstrology() {
  const testData = {
    year: 2025,
    month: 0, // January (0-indexed)
    date: 15,
    hour: 12,
    minute: 0,
    latitude: 40.7128, // New York
    longitude: -74.0060
  }

  console.log('Testing Astrologize API...')
  console.log('Parameters:', testData)

  try {
    const response = await fetch('https://alchm-backend.onrender.com/astrologize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    console.log('✅ API Response received!')
    console.log('Raw data structure:', Object.keys(data))
    
    // Basic extraction
    if (data.astrology_info?.tropical?._celestialBodies) {
      console.log('🪐 Celestial bodies found:', Object.keys(data.astrology_info.tropical._celestialBodies))
    }
    
    if (data.astrology_info?.tropical?._ascendant) {
      console.log('🌅 Ascendant found')
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

testAstrology()
```

## 6. Important Notes

### API Details
- **Endpoint:** `https://alchm-backend.onrender.com/astrologize`
- **Method:** POST
- **Content-Type:** application/json

### Month Indexing
⚠️ **Critical:** The API uses 0-indexed months (like JavaScript Date):
- January = 0
- February = 1
- ...
- December = 11

### Location Requirements
You need latitude and longitude coordinates. You can:
1. Use a default location (like New York in the examples)
2. Get user's location with browser geolocation API
3. Use a geocoding service to convert city names to coordinates

### Error Handling
The API can fail for various reasons:
- Network issues
- Invalid parameters
- Server downtime

Always wrap API calls in try-catch blocks and provide fallback behavior.

## 7. Advanced Features

### React Hook (for React/Next.js projects)
```typescript
import { useState, useEffect } from 'react'

export function usePlanetaryPositions(customParams?: any) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      setError(null)
      
      try {
        const params = customParams || getCurrentDateTimeLocation()
        const astroData = await fetchPlanetaryPositions(params)
        const planets = extractPlanetaryPositions(astroData)
        const ascendant = extractAscendant(astroData)
        
        setData({ planets, ascendant })
      } catch (err) {
        setError(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [customParams])

  return { data, loading, error }
}
```

### Express.js API Route
```javascript
// api/astrology.js
import { fetchPlanetaryPositions, getCurrentDateTimeLocation, extractPlanetaryPositions } from '../lib/astrologize-api.js'

export default async function handler(req, res) {
  try {
    const params = req.body || getCurrentDateTimeLocation()
    const astroData = await fetchPlanetaryPositions(params)
    const planets = extractPlanetaryPositions(astroData)
    
    res.json({ success: true, planets })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}
```

## 8. Getting Started Checklist

1. ✅ Copy the core API client (`lib/astrologize-api.ts`)
2. ✅ Copy the astrological data utilities (`lib/astrological-data.ts`)
3. ✅ Install TypeScript if using TypeScript
4. ✅ Test the API with the test script
5. ✅ Customize the default location in `getCurrentDateTimeLocation()`
6. ✅ Add error handling appropriate for your application
7. ✅ Implement geolocation if you want real user locations

This setup gives you everything needed to get real-time astrological data for any moment and location! 