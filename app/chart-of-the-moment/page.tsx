"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getPlanetaryDignity } from "@/lib/astrological-data"
import PlanetaryAgentChat from "@/components/planetary-agent-chat"
import Link from "next/link"

type PlanetaryPosition = {
  planet: string
  sign: string
  degree: number
  minute: number
  position: number
  retrograde: boolean
}

export default function ChartOfTheMoment() {
  const [positions, setPositions] = useState<PlanetaryPosition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCurrentPositions() {
      try {
        setLoading(true)
        const response = await fetch('/api/planetary-positions')
        
        if (!response.ok) {
          throw new Error('Failed to fetch planetary positions')
        }
        
        const data = await response.json()
        console.log('API response:', data)
        setPositions(data.planets || [])
      } catch (err) {
        console.error('Error fetching planetary positions:', err)
        setError('Failed to load planetary positions. Please try again later.')
      } finally {
        setLoading(false)
      }
    }
    
    fetchCurrentPositions()
    
    // Refresh every 5 minutes
    const intervalId = setInterval(fetchCurrentPositions, 5 * 60 * 1000)
    
    return () => clearInterval(intervalId)
  }, [])

  // Get color for dignity
  const getDignityColor = (planet: string, sign: string) => {
    const dignity = getPlanetaryDignity(planet, sign)
    
    switch (dignity) {
      case "domicile":
        return "border-green-500 dark:border-green-700"
      case "exaltation":
        return "border-blue-500 dark:border-blue-700"
      case "detriment":
        return "border-red-500 dark:border-red-700"
      case "fall":
        return "border-orange-500 dark:border-orange-700"
      default:
        return "border-gray-200 dark:border-gray-700"
    }
  }

  // Get badge for dignity
  const getDignityBadge = (planet: string, sign: string) => {
    const dignity = getPlanetaryDignity(planet, sign)
    
    switch (dignity) {
      case "domicile":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100"
      case "exaltation":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100"
      case "detriment":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
      case "fall":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
    }
  }

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold text-center mb-2">Chart of the Moment</h1>
      <p className="text-center mb-8 max-w-2xl mx-auto">
        Current planetary positions calculated based on your local time and location.
        Click on any planet to consult with its agent.
      </p>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Card key={i} className="border-2">
              <CardHeader>
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-4 w-2/3 mt-2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <p className="text-red-700 dark:text-red-300">{error}</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      ) : selectedPlanet ? (
        <>
          <Button 
            variant="outline" 
            className="mb-6"
            onClick={() => setSelectedPlanet(null)}
          >
            ← Back to All Planets
          </Button>
          
          <div className="max-w-4xl mx-auto">
            {Array.isArray(positions) && positions.filter(p => p.planet === selectedPlanet).map(position => (
              <PlanetaryAgentChat 
                key={position.planet}
                defaultPlanet={position.planet}
                defaultSign={position.sign}
                defaultDegree={position.degree.toString()}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
            {Array.isArray(positions) && positions.length > 0 ? (
              positions.map(position => (
                <Card 
                  key={position.planet}
                  className={`border-2 cursor-pointer transition-all hover:shadow-md ${getDignityColor(position.planet, position.sign)}`}
                  onClick={() => setSelectedPlanet(position.planet)}
                >
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>{position.planet}</CardTitle>
                      {position.retrograde && (
                        <span className="text-sm bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100 px-2 py-0.5 rounded-full">
                          ℞
                        </span>
                      )}
                    </div>
                    <div className="flex items-center mt-1 space-x-2">
                      <span className="text-lg font-medium">
                        {position.sign} {position.degree}°{position.minute}'
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getDignityBadge(position.planet, position.sign)}`}>
                        {getPlanetaryDignity(position.planet, position.sign) || 'Neutral'}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Click to consult with the {position.planet} agent about its current position and influence.
                    </p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center p-8">
                <p className="text-muted-foreground">No planetary positions available. Try refreshing the page.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => window.location.reload()}
                >
                  Refresh
                </Button>
              </div>
            )}
          </div>
          
          <div className="text-center">
            <Link href="/chart-interpreter">
              <Button variant="outline" size="lg">
                View Full Chart Interpretation →
              </Button>
            </Link>
          </div>
        </>
      )}
    </div>
  )
} 