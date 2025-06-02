'use client'

import { ReactNode, useEffect, useRef, useState } from 'react'
import { usePlanetaryPositions } from '@/hooks/use-planetary-positions'

interface PlanetaryDataProviderProps {
  children: ReactNode
  // Minimum time between API refreshes in milliseconds (default: 1 hour)
  minRefreshInterval?: number
  // Whether to show a warning when fallback data is used
  showFallbackWarning?: boolean
}

/**
 * Component that ensures planetary data is fetched on page load and refreshes 
 * only when necessary based on the movement of celestial bodies.
 * 
 * This provider minimizes API calls by:
 * 1. Refreshing only after significant time has passed
 * 2. Using window focus events to refresh data when the user returns to the app
 * 3. Not making redundant API calls for data that hasn't changed
 * 4. Using fallback data when the API is unavailable
 */
export function PlanetaryDataProvider({ 
  children,
  minRefreshInterval = 3600000, // Default: 1 hour minimum between refreshes
  showFallbackWarning = true
}: PlanetaryDataProviderProps) {
  // Keep track of the last time we refreshed the data
  const lastRefreshRef = useRef<number>(0)
  const [isInitialized, setIsInitialized] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  
  // Use the planetary positions hook with auto-refresh disabled
  const { 
    data, 
    loading, 
    error, 
    refetch, 
    lastFetchTime,
    usedFallback
  } = usePlanetaryPositions({
    autoRefresh: false // Disable automatic refreshing
  })

  // Function to determine if we should refresh based on time passed
  const shouldRefresh = () => {
    const now = Date.now()
    const timeSinceLastRefresh = now - lastRefreshRef.current
    
    // Only refresh if enough time has passed since last refresh
    return timeSinceLastRefresh > minRefreshInterval
  }
  
  // Handle refreshing data when needed
  const handleRefresh = () => {
    if (shouldRefresh()) {
      console.log('Refreshing planetary data due to time threshold')
      lastRefreshRef.current = Date.now()
      refetch()
    } else {
      console.log('Skipping refresh, not enough time has passed')
    }
  }

  // Initial data fetch when component mounts
  useEffect(() => {
    if (!isInitialized) {
      console.log('Initial planetary data fetch')
      refetch()
      lastRefreshRef.current = Date.now()
      setIsInitialized(true)
    }
  }, [refetch, isInitialized])

  // Set up window focus listener to refresh data when user returns to the app
  useEffect(() => {
    const handleFocus = () => {
      console.log('Window focused, checking if refresh needed')
      handleRefresh()
    }
    
    window.addEventListener('focus', handleFocus)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [])

  // Log any errors
  useEffect(() => {
    if (error) {
      console.error('Error in PlanetaryDataProvider:', error)
    }
  }, [error])

  // Log successful data fetches
  useEffect(() => {
    if (data && lastFetchTime) {
      console.log(`Planetary data updated at: ${new Date(lastFetchTime).toISOString()}`)
    }
  }, [data, lastFetchTime])

  // Show warning when fallback data is used
  useEffect(() => {
    if (usedFallback && showFallbackWarning) {
      setShowWarning(true)
      // Hide warning after 5 seconds
      const timer = setTimeout(() => {
        setShowWarning(false)
      }, 5000)
      return () => clearTimeout(timer)
    } else {
      setShowWarning(false)
    }
  }, [usedFallback, showFallbackWarning])

  return (
    <>
      {showWarning && (
        <div className="fixed bottom-4 right-4 bg-amber-100 border border-amber-400 text-amber-800 px-4 py-2 rounded shadow-md z-50 text-sm">
          Using fallback planetary data. Live API unavailable.
        </div>
      )}
      {children}
    </>
  )
} 