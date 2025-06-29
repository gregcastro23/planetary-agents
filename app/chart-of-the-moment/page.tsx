"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getPlanetaryDignity } from "@/lib/astrological-data"
import PlanetaryAgentChat from "@/components/planetary-agent-chat"
import Link from "next/link"

// New: fetch the unified moment analysis from the backend
async function fetchMomentAnalysis() {
  const res = await fetch("/api/moment-analysis", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch moment analysis");
  return await res.json();
}

type PlanetaryPosition = {
  planet: string
  sign: string
  degree: number
  minute: number
  position: number
  retrograde: boolean
  dignity?: string
}

type AlchmScores = {
  spirit: number
  essence: number
  matter: number
  substance: number
  kalchm?: number
  monica?: number
  heat?: number
  entropy?: number
  reactivity?: number
  gregsEnergy?: number
}

export default function ChartOfTheMoment() {
  const [moment, setMoment] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null)

  const loadMoment = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchMomentAnalysis()
      setMoment(data)
    } catch (err) {
      setError("Failed to load chart of the moment. Please try again later.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMoment()
  }, [])

  const positions: PlanetaryPosition[] = moment?.positions?.planets || []
  const alchm: AlchmScores = moment?.alchm || {}
  const summary = moment?.analysis?.chartAnalysis?.overallAssessment
  const keyThemes = moment?.analysis?.chartAnalysis?.keyThemes
  const food = moment?.analysis?.foodRecommendations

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
        Unified planetary and alchemical analysis for the current moment. Click any planet to consult its agent.
      </p>
      <div className="flex justify-center mb-6">
        <Button variant="outline" onClick={loadMoment} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Chart of the Moment"}
        </Button>
      </div>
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
            onClick={loadMoment}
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
            {positions.filter(p => p.planet === selectedPlanet).map(position => (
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
            {positions.length > 0 ? (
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
                  onClick={loadMoment}
                >
                  Refresh
                </Button>
              </div>
            )}
          </div>
          {/* MVP Unified Summary */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Unified Chart of the Moment Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {summary && <div className="mb-2 font-semibold">{summary}</div>}
              {keyThemes && (
                <ul className="list-disc ml-6 text-muted-foreground">
                  {keyThemes.map((theme: string, i: number) => <li key={i}>{theme}</li>)}
                </ul>
              )}
              {alchm && (
                <div className="mt-4">
                  <div className="font-medium">Alchemical/Thermodynamic Scores:</div>
                  <ul className="text-sm ml-4">
                    {Object.entries(alchm).map(([k, v]) => (
                      <li key={k}><strong>{k}:</strong> {typeof v === 'number' ? v.toFixed(3) : String(v)}</li>
                    ))}
                  </ul>
                </div>
              )}
              {food && (
                <div className="mt-4">
                  <div className="font-medium">Food Recommendations:</div>
                  <ul className="text-sm ml-4">
                    {food.primaryFoods && <li><strong>Primary:</strong> {food.primaryFoods.join(', ')}</li>}
                    {food.supportiveFoods && <li><strong>Supportive:</strong> {food.supportiveFoods.join(', ')}</li>}
                    {food.avoidFoods && <li><strong>Avoid:</strong> {food.avoidFoods.join(', ')}</li>}
                    {food.preparationMethods && <li><strong>Prep:</strong> {food.preparationMethods.join(', ')}</li>}
                    {food.timingGuidance && <li><strong>Timing:</strong> {food.timingGuidance}</li>}
                    {food.reasoning && <li><strong>Reasoning:</strong> {food.reasoning}</li>}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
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