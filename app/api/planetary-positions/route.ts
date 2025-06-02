import { NextResponse } from "next/server"
import { 
  fetchPlanetaryPositions, 
  getCurrentDateTimeLocation, 
  extractPlanetaryPositions, 
  extractAscendant,
  extractMidheaven,
  parsePlanetaryPosition 
} from "@/lib/astrologize-api"
import { getPlanetaryDignity } from "@/lib/astrological-data"

// Server-side cache to reduce calls to external API
interface CacheEntry {
  data: any;
  timestamp: number;
}

const CACHE_DURATION = 3600000; // 1 hour cache in milliseconds
const cache: Record<string, CacheEntry> = {};

// Helper function to check if cache is valid
function getCachedData(cacheKey: string): any | null {
  const entry = cache[cacheKey];
  if (!entry) return null;
  
  const now = Date.now();
  if (now - entry.timestamp < CACHE_DURATION) {
    console.log(`Using cached data for key: ${cacheKey}`);
    return entry.data;
  }
  
  // Cache expired
  console.log(`Cache expired for key: ${cacheKey}`);
  return null;
}

// Helper function to set cache
function setCacheData(cacheKey: string, data: any): void {
  cache[cacheKey] = {
    data,
    timestamp: Date.now()
  };
  console.log(`Cached data for key: ${cacheKey}`);
}

// Helper function to generate cache key
function generateCacheKey(params: any): string {
  return `planetary-positions-${JSON.stringify(params)}`;
}

// Helper function to add cache control headers
function addNoCacheHeaders(response: NextResponse) {
  response.headers.set('Cache-Control', 'no-store, must-revalidate');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');
  return response;
}

export async function POST(req: Request) {
  console.log('POST /api/planetary-positions called at', new Date().toISOString());
  
  try {
    const body = await req.json()
    console.log('Request body:', JSON.stringify(body));
    
    // Use provided parameters or defaults for current time/location
    const params = body.year ? {
      year: body.year,
      month: body.month,
      date: body.date,
      hour: body.hour || 0,
      minute: body.minute || 0,
      latitude: body.latitude || 40.7128,
      longitude: body.longitude || -74.0060,
    } : getCurrentDateTimeLocation()
    
    console.log('Using parameters:', JSON.stringify(params));
    
    // Check cache first
    const cacheKey = generateCacheKey(params);
    const cachedData = getCachedData(cacheKey);
    
    if (cachedData) {
      console.log('Returning cached planetary positions');
      const response = NextResponse.json(cachedData);
      return addNoCacheHeaders(response);
    }
    
    // Not in cache, fetch from external API
    const astroData = await fetchPlanetaryPositions(params)
    
    // Extract and process the planetary data
    const planetaryPositions = extractPlanetaryPositions(astroData)
    
    // Extract the Ascendant (rising sign)
    const ascendant = extractAscendant(astroData)
    
    // Extract the Midheaven (MC)
    const midheaven = extractMidheaven(astroData)
    
    // Process and enhance the planetary data
    const enhancedPlanets = planetaryPositions.map(planetData => {
      const parsed = parsePlanetaryPosition(planetData)
      return {
        ...parsed,
        dignity: getPlanetaryDignity(parsed.planet, parsed.sign),
      }
    })
    
    // Get birth info from response if available
    const birthInfo = astroData.astrology_info?.birth_info || params
    
    const responseData = {
      success: true,
      timestamp: new Date().toISOString(),
      location: {
        latitude: birthInfo.latitude,
        longitude: birthInfo.longitude,
      },
      dateTime: {
        year: birthInfo.year,
        month: birthInfo.month,
        date: birthInfo.date,
        hour: birthInfo.hour,
        minute: birthInfo.minute,
      },
      ascendant: ascendant ? {
        sign: ascendant.sign,
        degree: ascendant.degree,
        minute: ascendant.minute,
        fullDegree: `${ascendant.degree}°${ascendant.minute.toString().padStart(2, '0')}'`
      } : null,
      midheaven: midheaven ? {
        sign: midheaven.sign,
        degree: midheaven.degree,
        minute: midheaven.minute,
        fullDegree: `${midheaven.degree}°${midheaven.minute.toString().padStart(2, '0')}'`
      } : null,
      planets: enhancedPlanets,
    };
    
    // Cache the response
    setCacheData(cacheKey, responseData);
    
    const response = NextResponse.json(responseData);
    console.log('POST /api/planetary-positions completed successfully');
    return addNoCacheHeaders(response);
  } catch (error) {
    console.error("Error in POST /api/planetary-positions:", error)
    const errorResponse = NextResponse.json(
      { 
        success: false,
        error: "Failed to fetch planetary positions",
        message: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
    return addNoCacheHeaders(errorResponse);
  }
}

export async function GET() {
  console.log('GET /api/planetary-positions called at', new Date().toISOString());
  
  try {
    // For GET requests, return current planetary positions
    const params = getCurrentDateTimeLocation()
    console.log('Using current parameters:', JSON.stringify(params));
    
    // Check cache first
    const cacheKey = generateCacheKey(params);
    const cachedData = getCachedData(cacheKey);
    
    if (cachedData) {
      console.log('Returning cached planetary positions');
      const response = NextResponse.json(cachedData);
      return addNoCacheHeaders(response);
    }
    
    // Not in cache, fetch from external API
    const astroData = await fetchPlanetaryPositions(params)
    
    // Extract and process the planetary data
    const planetaryPositions = extractPlanetaryPositions(astroData)
    
    // Extract the Ascendant (rising sign)
    const ascendant = extractAscendant(astroData)
    
    // Extract the Midheaven (MC)
    const midheaven = extractMidheaven(astroData)
    
    // Process and enhance the planetary data
    const enhancedPlanets = planetaryPositions.map(planetData => {
      const parsed = parsePlanetaryPosition(planetData)
      return {
        ...parsed,
        dignity: getPlanetaryDignity(parsed.planet, parsed.sign),
      }
    })
    
    // Get birth info from response if available
    const birthInfo = astroData.astrology_info?.birth_info || params
    
    const responseData = {
      success: true,
      timestamp: new Date().toISOString(),
      location: {
        latitude: birthInfo.latitude,
        longitude: birthInfo.longitude,
      },
      dateTime: {
        year: birthInfo.year,
        month: birthInfo.month,
        date: birthInfo.date,
        hour: birthInfo.hour,
        minute: birthInfo.minute,
      },
      ascendant: ascendant ? {
        sign: ascendant.sign,
        degree: ascendant.degree,
        minute: ascendant.minute,
        fullDegree: `${ascendant.degree}°${ascendant.minute.toString().padStart(2, '0')}'`
      } : null,
      midheaven: midheaven ? {
        sign: midheaven.sign,
        degree: midheaven.degree,
        minute: midheaven.minute,
        fullDegree: `${midheaven.degree}°${midheaven.minute.toString().padStart(2, '0')}'`
      } : null,
      planets: enhancedPlanets,
    };
    
    // Cache the response
    setCacheData(cacheKey, responseData);
    
    const response = NextResponse.json(responseData);
    console.log('GET /api/planetary-positions completed successfully');
    return addNoCacheHeaders(response);
  } catch (error) {
    console.error("Error in GET /api/planetary-positions:", error)
    const errorResponse = NextResponse.json(
      { 
        success: false,
        error: "Failed to fetch current planetary positions",
        message: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
    return addNoCacheHeaders(errorResponse);
  }
} 