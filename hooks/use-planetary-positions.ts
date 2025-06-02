import { useState, useEffect, useCallback } from 'react'
import { fallbackPlanetaryPositions } from '@/lib/planets/fallback-positions'

interface PlanetPosition {
  planet: string
  sign: string
  degree: number
  fullDegree: string
  retrograde: boolean
  dignity?: string
}

interface AscendantPosition {
  sign: string
  degree: number
  minute: number
  fullDegree: string
}

interface MidheavenPosition {
  sign: string
  degree: number
  minute: number
  fullDegree: string
}

interface PlanetaryPositionsData {
  success: boolean
  timestamp: string
  location: {
    latitude: number
    longitude: number
  }
  dateTime: {
    year: number
    month: number
    date: number
    hour: number
    minute: number
  }
  ascendant: AscendantPosition | null
  midheaven: MidheavenPosition | null
  planets: PlanetPosition[]
}

interface UsePlanetaryPositionsOptions {
  autoRefresh?: boolean
  refreshInterval?: number // in milliseconds
  year?: number
  month?: number
  date?: number
  hour?: number
  minute?: number
  latitude?: number
  longitude?: number
}

// Cache for planetary positions data to reduce API calls
const CACHE_DURATION = 3600000; // 1 hour cache duration
let cachedData: PlanetaryPositionsData | null = null;
let cacheTimestamp = 0;

export function usePlanetaryPositions(options: UsePlanetaryPositionsOptions = {}) {
  const [data, setData] = useState<PlanetaryPositionsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [lastFetchTime, setLastFetchTime] = useState<number | null>(null)
  const [usedFallback, setUsedFallback] = useState(false)
  
  // Check if cached data is valid
  const isCacheValid = useCallback(() => {
    if (!cachedData) return false;
    
    const now = Date.now();
    return (now - cacheTimestamp) < CACHE_DURATION;
  }, []);
  
  const fetchPositions = useCallback(async (forceRefresh = false) => {
    // Check cache first unless forced refresh
    if (!forceRefresh && isCacheValid()) {
      console.log('Using cached planetary positions data');
      setData(cachedData);
      setLoading(false);
      setUsedFallback(false);
      return;
    }
    
    try {
      setLoading(true)
      setError(null)
      setUsedFallback(false)
      
      // Log that we're fetching positions
      console.log('Fetching planetary positions from API...');
      
      const body = options.year ? {
        year: options.year,
        month: options.month,
        date: options.date,
        hour: options.hour,
        minute: options.minute,
        latitude: options.latitude,
        longitude: options.longitude,
      } : undefined
      
      console.log('Using request body:', body ? JSON.stringify(body) : 'current time');
      
      try {
        const response = await fetch('/api/planetary-positions', {
          method: body ? 'POST' : 'GET',
          headers: body ? { 'Content-Type': 'application/json' } : undefined,
          body: body ? JSON.stringify(body) : undefined,
          cache: 'no-store', // Prevent caching
        })
        
        if (!response.ok) {
          throw new Error(`Failed to fetch planetary positions: ${response.statusText}`)
        }
        
        const result = await response.json()
        
        if (!result.success) {
          throw new Error(result.error || 'Failed to fetch planetary positions')
        }
        
        console.log('Successfully fetched planetary positions');
        
        // Update cache
        cachedData = result;
        cacheTimestamp = Date.now();
        
        setData(result)
        setLastFetchTime(Date.now())
      } catch (err) {
        console.error('API fetch failed, using fallback data:', err);
        
        // Use fallback data if available
        setUsedFallback(true);
        
        // If we have cached data, use that as our first fallback
        if (cachedData) {
          console.log('Using cached data as fallback');
          setData(cachedData);
        } else {
          // Otherwise use our hardcoded fallback data
          console.log('Using hardcoded fallback planetary positions');
          setData(fallbackPlanetaryPositions as unknown as PlanetaryPositionsData);
        }
        
        // Still set the error so we can track it
        setError(err instanceof Error ? err : new Error('Unknown error'))
      }
    } finally {
      setLoading(false)
    }
  }, [options, isCacheValid]);

  useEffect(() => {
    // Use cached data immediately if available
    if (isCacheValid()) {
      console.log('Using cached planetary positions on mount');
      setData(cachedData);
      setLoading(false);
    } else {
      // Otherwise fetch fresh data
      fetchPositions(false);
    }
    
    // Set up regular refresh if enabled with a reasonable interval
    let interval: NodeJS.Timeout | null = null;
    
    if (options.autoRefresh) {
      const refreshInterval = Math.max(options.refreshInterval || 3600000, 3600000); // Minimum 1 hour
      console.log(`Setting up auto-refresh every ${refreshInterval}ms`);
      
      interval = setInterval(() => fetchPositions(false), refreshInterval);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    }
  }, [
    options.year,
    options.month,
    options.date,
    options.hour,
    options.minute,
    options.latitude,
    options.longitude,
    options.autoRefresh,
    options.refreshInterval,
    fetchPositions,
    isCacheValid
  ])

  const getPlanetPosition = (planetName: string): PlanetPosition | undefined => {
    return data?.planets.find(p => p.planet.toLowerCase() === planetName.toLowerCase())
  }

  return {
    data,
    loading,
    error,
    usedFallback,
    refetch: () => fetchPositions(true), // Force refresh
    getPlanetPosition,
    ascendant: data?.ascendant || null,
    midheaven: data?.midheaven || null,
    lastFetchTime,
  }
} 