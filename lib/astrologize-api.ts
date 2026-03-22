interface AstrologizeRequest {
  year: number
  month: number
  date: number
  hour: number
  minute: number
  latitude: number
  longitude: number
  [key: string]: any
}

interface PlanetPosition {
  planet: string
  sign: string
  degree: number
  minute: number
  retrograde: boolean
  position: number // absolute position in 360° zodiac
}

interface AscendantData {
  sign: string
  degree: number
  minute: number
  position: number
}

interface MidheavenData {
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
        Sign?: {
          label?: string
        }
        ChartPosition?: {
          Ecliptic?: {
            DecimalDegrees?: number
          }
        }
      }
      _midheaven?: {
        Sign?: {
          label?: string
        }
        ChartPosition?: {
          Ecliptic?: {
            DecimalDegrees?: number
          }
        }
      }
    },
    birth_info?: {
      year: number
      month: number
      date: number
      hour: number
      minute: number
      latitude: number
      longitude: number
    }
  }
  [key: string]: any
}

// Sign boundaries in the 360° zodiac
const SIGN_BOUNDARIES = {
  "Aries": 0,
  "Taurus": 30,
  "Gemini": 60,
  "Cancer": 90,
  "Leo": 120,
  "Virgo": 150,
  "Libra": 180,
  "Scorpio": 210,
  "Sagittarius": 240,
  "Capricorn": 270,
  "Aquarius": 300,
  "Pisces": 330
}

// Convert absolute position to position within sign
function positionWithinSign(absolutePosition: number, sign: string): { degree: number, minute: number } {
  // Get the starting degree of the sign
  const signStart = SIGN_BOUNDARIES[sign as keyof typeof SIGN_BOUNDARIES] || 0
  
  // Calculate position within sign (0-30 degrees)
  let posInSign = absolutePosition - signStart
  
  // Handle edge cases where position might be slightly outside sign bounds
  if (posInSign < 0) posInSign += 360
  if (posInSign >= 30) posInSign = posInSign % 30
  
  // Extract degrees and minutes
  const degree = Math.floor(posInSign)
  const minute = Math.floor((posInSign - degree) * 60)
  
  return { degree, minute }
}

export async function fetchPlanetaryPositions(params: AstrologizeRequest): Promise<AstrologizeResponse> {
  const apiUrl = 'https://alchm-backend.onrender.com/astrologize'
  
  // Validate parameters before sending to API
  if (!params || typeof params !== 'object') {
    console.error('Invalid parameters for astrologize API:', params);
    throw new Error('Invalid parameters for planetary positions');
  }
  
  // Ensure all required fields are present
  const requiredFields = ['year', 'month', 'date', 'hour', 'minute', 'latitude', 'longitude'];
  for (const field of requiredFields) {
    if ((params as any)[field] === undefined || (params as any)[field] === null) {
      console.error(`Missing required field ${field} for astrologize API`);
      throw new Error(`Missing required field ${field} for planetary positions`);
    }
  }
  
  try {
    console.log('Fetching planetary positions with params:', JSON.stringify(params));
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
      cache: 'no-store', // Prevent caching of API responses
      signal: AbortSignal.timeout(4000), // Prevent Vercel Serverless timeout
    })

    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`)
    }

    const data = await response.json()
    
    // Validate the response contains the expected data
    if (!data || !data.astrology_info || !data.astrology_info.tropical) {
      console.error('Invalid response from astrologize API:', data);
      throw new Error('Invalid response from astrologize API');
    }
    
    return data
  } catch (error) {
    console.error('Error fetching planetary positions:', error)
    throw error
  }
}

export function extractAscendant(data: AstrologizeResponse): AscendantData | null {
  try {
    const ascendantData = data.astrology_info?.tropical?._ascendant
    
    if (!ascendantData || !ascendantData.Sign || !ascendantData.ChartPosition?.Ecliptic?.DecimalDegrees) {
      return null
    }
    
    const sign = ascendantData.Sign.label || 'Unknown'
    const position = ascendantData.ChartPosition.Ecliptic.DecimalDegrees
    
    // Calculate degree within sign
    const { degree, minute } = positionWithinSign(position, sign)
    
    return {
      sign,
      degree,
      minute,
      position
    }
  } catch (error) {
    console.error('Error extracting ascendant:', error)
    return null
  }
}

export function extractMidheaven(data: AstrologizeResponse): MidheavenData | null {
  try {
    const mcData = data.astrology_info?.tropical?._midheaven
    
    if (!mcData || !mcData.Sign || !mcData.ChartPosition?.Ecliptic?.DecimalDegrees) {
      return null
    }
    
    const sign = mcData.Sign.label || 'Unknown'
    const position = mcData.ChartPosition.Ecliptic.DecimalDegrees
    
    // Calculate degree within sign
    const { degree, minute } = positionWithinSign(position, sign)
    
    return {
      sign,
      degree,
      minute,
      position
    }
  } catch (error) {
    console.error('Error extracting midheaven:', error)
    return null
  }
}

export function extractPlanetaryPositions(data: AstrologizeResponse): PlanetPosition[] {
  if (!data.astrology_info?.tropical?._celestialBodies) {
    return []
  }
  
  const celestialBodies = data.astrology_info.tropical._celestialBodies
  
  // Process each celestial body into our standard format
  const planets = Object.entries(celestialBodies)
    .filter(([key]) => key !== 'all') // Skip the 'all' entry
    .map(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        const planet = key.charAt(0).toUpperCase() + key.slice(1) // Capitalize planet name
        const sign = value.Sign?.label || 'Unknown'
        const absolutePosition = value.ChartPosition?.Ecliptic?.DecimalDegrees || 0
        
        // Calculate position within sign (0-30°)
        const { degree, minute } = positionWithinSign(absolutePosition, sign)
        
        return {
          planet,
          sign,
          degree,
          minute,
          retrograde: value.isRetrograde || false,
          position: absolutePosition // keep the absolute position for reference
        }
      }
      return null
    })
    .filter((p): p is PlanetPosition => p !== null)
  
  // Sort planets in traditional order
  const planetOrder = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"]
  planets.sort((a, b) => {
    if (!a || !b) return 0;
    const aIndex = planetOrder.indexOf(a.planet)
    const bIndex = planetOrder.indexOf(b.planet)
    
    if (aIndex === -1 && bIndex === -1) return 0
    if (aIndex === -1) return 1
    if (bIndex === -1) return -1
    return aIndex - bIndex
  })
  
  return planets.filter((p): p is PlanetPosition => p !== null);
}

export function parsePlanetaryPosition(planetData: PlanetPosition): {
  planet: string
  sign: string
  degree: number
  fullDegree: string
  retrograde: boolean
} {
  // Format minutes with leading zero if needed
  const minutes = planetData.minute.toString().padStart(2, '0')
  
  return {
    planet: planetData.planet,
    sign: planetData.sign,
    degree: planetData.degree,
    fullDegree: `${planetData.degree}°${minutes}'`,
    retrograde: planetData.retrograde || false,
  }
}

export function getCurrentDateTimeLocation(): AstrologizeRequest {
  const now = new Date()
  
  // Log current time for debugging
  console.log(`Getting current date/time: ${now.toISOString()}`);
  
  // Default to New York coordinates if geolocation is not available
  // You can update this to use browser geolocation API if needed
  return {
    year: now.getFullYear(),
    month: now.getMonth(), // JavaScript months are already 0-indexed (0-11), so we don't add 1
    date: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
    latitude: 40.7128, // New York latitude
    longitude: -74.0060, // New York longitude
  }
}

/**
 * Calls the Alchemize API endpoint and returns the formatted response.
 * @param params - The parameters for the alchemize calculation (should include planetary positions, date, etc.)
 * @returns The alchemical analysis result from the API.
 */
export async function fetchAlchemizeAnalysis(params: Record<string, any>): Promise<any> {
  const apiUrl = 'https://alchm-backend.onrender.com/alchemize';
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
      cache: 'no-store',
      signal: AbortSignal.timeout(4000), // Prevent Vercel Serverless timeout
    });
    if (!response.ok) {
      throw new Error(`Alchemize API request failed with status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching alchemize analysis:', error);
    throw error;
  }
} 