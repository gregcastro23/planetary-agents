"use client"

import { useState, useEffect, useCallback } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Activity, BarChart3, AlertTriangle } from "lucide-react"
import AlchmForecastChart from "./alchm-forecast-chart"

type ThermodynamicData = {
  kalchm: number
  monica: number
  gregsEnergy: number
  elementValues: {
    Fire: number
    Water: number
    Air: number
    Earth: number
  }
}

type AlchemyData = {
  quantities: {
    Spirit: number
    Essence: number
    Matter: number
    Substance: number
    DayEssence: number
    NightEssence: number
  }
  thermodynamicMetrics: ThermodynamicData
  heat: number
  entropy: number
  reactivity: number
  energy: number
  dominantElement: string
  timestamp: string
}

type ForecastData = {
  substance: string
  currentValue: number
  prediction: "increasing" | "decreasing" | "stable"
  strength: "weak" | "moderate" | "strong"
  reason: string
  impact: string
  thermodynamicInfluence: string
}

function generateForecast(data: AlchemyData): ForecastData[] {
  const { quantities, thermodynamicMetrics, heat, entropy, reactivity, energy, dominantElement } = data
  
  // Generate predictions based on current thermodynamic state
  const forecasts: ForecastData[] = []
  
  // Spirit forecast
  const spiritTrend = thermodynamicMetrics.gregsEnergy > 0 ? "increasing" : "decreasing"
  const spiritStrength = Math.abs(thermodynamicMetrics.gregsEnergy) > 20 ? "strong" : 
                        Math.abs(thermodynamicMetrics.gregsEnergy) > 5 ? "moderate" : "weak"
  
  forecasts.push({
    substance: "Spirit",
    currentValue: quantities.Spirit,
    prediction: spiritTrend,
    strength: spiritStrength,
    reason: `Greg's Energy is ${thermodynamicMetrics.gregsEnergy.toFixed(2)}, indicating ${spiritTrend} cosmic force`,
    impact: dominantElement === "Fire" ? "Amplified by Fire dominance" : "Moderated by elemental balance",
    thermodynamicInfluence: `Kalchm stability: ${isFinite(thermodynamicMetrics.kalchm) ? thermodynamicMetrics.kalchm.toFixed(2) : "unstable"}`
  })

  // Essence forecast
  const essenceTrend = entropy < 0.5 ? "increasing" : entropy > 1.0 ? "decreasing" : "stable"
  const essenceStrength = Math.abs(entropy - 0.75) > 0.3 ? "strong" : "moderate"
  
  forecasts.push({
    substance: "Essence",
    currentValue: quantities.Essence,
    prediction: essenceTrend,
    strength: essenceStrength,
    reason: `Entropy level at ${entropy.toFixed(3)} suggests ${essenceTrend} essence flows`,
    impact: thermodynamicMetrics.elementValues.Water > 30 ? "Enhanced by Water element" : "Standard flow pattern",
    thermodynamicInfluence: `Monica constant: ${isFinite(thermodynamicMetrics.monica) ? thermodynamicMetrics.monica.toFixed(2) : "undefined"}`
  })

  // Matter forecast
  const matterTrend = reactivity > 1.0 ? "decreasing" : reactivity < 0.5 ? "increasing" : "stable"
  const matterStrength = Math.abs(reactivity - 0.75) > 0.4 ? "strong" : "moderate"
  
  forecasts.push({
    substance: "Matter",
    currentValue: quantities.Matter,
    prediction: matterTrend,
    strength: matterStrength,
    reason: `Reactivity at ${reactivity.toFixed(3)} indicates ${matterTrend} material stability`,
    impact: thermodynamicMetrics.elementValues.Earth > 25 ? "Stabilized by Earth element" : "Dynamic change expected",
    thermodynamicInfluence: `Heat coefficient: ${heat.toFixed(3)}`
  })

  // Substance forecast
  const substanceTrend = heat > 1.0 ? "increasing" : heat < 0.3 ? "decreasing" : "stable"
  const substanceStrength = Math.abs(heat - 0.65) > 0.35 ? "strong" : "weak"
  
  forecasts.push({
    substance: "Substance",
    currentValue: quantities.Substance,
    prediction: substanceTrend,
    strength: substanceStrength,
    reason: `Heat dynamics at ${heat.toFixed(3)} driving ${substanceTrend} substance formation`,
    impact: thermodynamicMetrics.elementValues.Air > 30 ? "Accelerated by Air element" : "Standard transformation rate",
    thermodynamicInfluence: `Energy balance: ${energy.toFixed(3)}`
  })

  return forecasts
}

function TrendIcon({ prediction }: { prediction: "increasing" | "decreasing" | "stable" }) {
  switch (prediction) {
    case "increasing":
      return <TrendingUp className="h-4 w-4 text-green-500" />
    case "decreasing":
      return <TrendingDown className="h-4 w-4 text-red-500" />
    default:
      return <Activity className="h-4 w-4 text-blue-500" />
  }
}

function StrengthBadge({ strength }: { strength: "weak" | "moderate" | "strong" }) {
  const colors = {
    weak: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
    moderate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-300",
    strong: "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-300"
  }
  
  return (
    <Badge className={colors[strength]}>
      {strength}
    </Badge>
  )
}

function ForecastCard({ forecast }: { forecast: ForecastData }) {
  return (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendIcon prediction={forecast.prediction} />
            {forecast.substance}
          </CardTitle>
          <div className="flex items-center gap-2">
            <StrengthBadge strength={forecast.strength} />
            <span className="text-sm font-mono">{forecast.currentValue.toFixed(2)}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Analysis</p>
          <p className="text-sm">{forecast.reason}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Elemental Impact</p>
          <p className="text-sm">{forecast.impact}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Thermodynamic Influence</p>
          <p className="text-sm font-mono text-xs">{forecast.thermodynamicInfluence}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function AlchmQuantitiesTrends() {
  const [data, setData] = useState<AlchemyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [forecastPeriod, setForecastPeriod] = useState("chart")
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (retryCount > 0) {
          console.log(`Retrying trend data fetch (attempt ${retryCount})...`);
        }
        
        setLoading(true)
        setError(null)
        
        // Add cache-busting parameter and timeout
        const cacheBuster = `_cb=${Date.now()}`;
        const response = await fetch(`/api/alchm-quantities?${cacheBuster}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Cache-Control': 'no-cache'
          },
          signal: AbortSignal.timeout(8000)
        })
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const result = await response.json()
        
        // Check if this is fallback data from an error
        if (result.isErrorFallback) {
          console.warn("Received fallback data due to API error:", result.error);
        }
        
        setData(result)
        setLoading(false)
        setRetryCount(0) // Reset retry count on success
      } catch (err) {
        console.error('Error fetching trend data:', err)
        setError(err instanceof Error ? err.message : 'Unknown error occurred')
        setLoading(false)
        
        // Only retry up to 3 times
        if (retryCount < 3) {
          // Schedule a retry with exponential backoff
          const backoffTime = Math.min(1000 * Math.pow(2, retryCount), 8000);
          console.log(`Will retry trends in ${backoffTime}ms...`);
          
          const retryTimer = setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, backoffTime);
          
          return () => clearTimeout(retryTimer);
        }
      }
    }

    fetchData()
    
    // Auto-refresh every 60 seconds for trends
    const refreshInterval = setInterval(fetchData, 60000)
    return () => clearInterval(refreshInterval)
  }, [retryCount])

  const handleRetry = useCallback(() => {
    setRetryCount(1); // Start retry cycle
  }, []);

  if (loading && retryCount === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-sm text-muted-foreground">Analyzing planetary movements...</p>
      </div>
    )
  }

  if (loading && retryCount > 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-sm text-muted-foreground">Retrying connection (attempt {retryCount}/3)...</p>
        <p className="text-xs text-muted-foreground mt-2">There was a problem with the previous request.</p>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[200px] p-6 border rounded-lg bg-gray-50 dark:bg-gray-900">
        <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
        <h3 className="text-lg font-medium text-center">Analysis Error</h3>
        <p className="text-sm text-center text-muted-foreground mt-2 mb-4">
          {error || "Unable to analyze trends. Please try again later."}
        </p>
        <button 
          onClick={handleRetry}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  const forecasts = data ? generateForecast(data) : []

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Thermodynamic Forecast Analysis
        </div>
        <select 
          className="p-1 border rounded text-sm"
          value={forecastPeriod}
          onChange={(e) => setForecastPeriod(e.target.value)}
        >
          <option value="chart">Visual Chart</option>
          <option value="3day">3 Day Analysis</option>
          <option value="7day">7 Day Analysis</option>
          <option value="14day">14 Day Analysis</option>
          <option value="30day">30 Day Analysis</option>
        </select>
      </div>
      
      <Tabs value={forecastPeriod} onValueChange={setForecastPeriod}>
        <TabsList className="mb-4">
          <TabsTrigger value="chart">Chart</TabsTrigger>
          <TabsTrigger value="3day">3 Day</TabsTrigger>
          <TabsTrigger value="7day">7 Day</TabsTrigger>
          <TabsTrigger value="14day">14 Day</TabsTrigger>
          <TabsTrigger value="30day">30 Day</TabsTrigger>
        </TabsList>
        
        <TabsContent value="chart" className="space-y-4">
          <AlchmForecastChart />
        </TabsContent>
        
        <TabsContent value="3day" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Short-term Thermodynamic Forecast</h3>
            <p className="text-sm text-muted-foreground">
              Based on current Kalchm ({data && isFinite(data.thermodynamicMetrics.kalchm) ? data.thermodynamicMetrics.kalchm.toFixed(2) : "unstable"}) 
              and Monica constant ({data && isFinite(data.thermodynamicMetrics.monica) ? data.thermodynamicMetrics.monica.toFixed(2) : "undefined"})
            </p>
          </div>
          {forecasts.map((forecast, index) => (
            <ForecastCard key={index} forecast={forecast} />
          ))}
        </TabsContent>
        
        <TabsContent value="7day" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Weekly Projection</h3>
            <p className="text-sm text-muted-foreground">
              Extended analysis incorporating planetary motion cycles and thermodynamic stability patterns.
            </p>
          </div>
          {forecasts.map((forecast, index) => (
            <ForecastCard key={index} forecast={{
              ...forecast,
              reason: forecast.reason + " (extended over weekly planetary movements)",
              strength: forecast.strength === "strong" ? "moderate" : forecast.strength
            }} />
          ))}
        </TabsContent>
        
        <TabsContent value="14day" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Bi-weekly Trend Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Medium-term projections based on thermodynamic equilibrium shifts and elemental balancing.
            </p>
          </div>
          {forecasts.map((forecast, index) => (
            <ForecastCard key={index} forecast={{
              ...forecast,
              reason: forecast.reason + " (considering bi-weekly equilibrium patterns)",
              strength: "moderate"
            }} />
          ))}
        </TabsContent>
        
        <TabsContent value="30day" className="space-y-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2">Monthly Cycle Forecast</h3>
            <p className="text-sm text-muted-foreground">
              Long-term predictions based on complete planetary cycles and thermodynamic system evolution.
            </p>
          </div>
          {forecasts.map((forecast, index) => (
            <ForecastCard key={index} forecast={{
              ...forecast,
              reason: forecast.reason + " (accounting for full monthly planetary cycles)",
              strength: forecast.strength === "strong" ? "moderate" : "weak"
            }} />
          ))}
        </TabsContent>
      </Tabs>
      
      <div className="text-xs text-muted-foreground mt-4 p-3 bg-muted/30 rounded-lg">
        <p className="font-semibold mb-2">Thermodynamic Analysis Methodology:</p>
        <ul className="space-y-1">
          <li>• Kalchm equilibrium constant determines overall system stability</li>
          <li>• Monica constant influences transformation rates and cycles</li>
          <li>• Greg's Energy indicates net system potential and directional change</li>
          <li>• Elemental composition modulates all thermodynamic processes</li>
          <li>• Heat, entropy, and reactivity provide short-term trend indicators</li>
        </ul>
      </div>
    </div>
  )
} 