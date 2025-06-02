"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Calendar, Activity } from "lucide-react"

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

type ChartDataPoint = {
  date: string
  timestamp: number
  Spirit: number
  Essence: number
  Matter: number
  Substance: number
  isForecast: boolean
  dayLabel: string
}

// Custom tooltip component
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white dark:bg-gray-800 p-3 border rounded-lg shadow-lg">
        <p className="font-medium text-sm mb-2">{data.dayLabel}</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm">
                {entry.dataKey}: {entry.value.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
        {data.isForecast && (
          <Badge variant="outline" className="mt-2 text-xs">
            Forecast
          </Badge>
        )}
      </div>
    )
  }
  return null
}

function generateForecastData(currentData: AlchemyData, days: number): ChartDataPoint[] {
  const data: ChartDataPoint[] = []
  const now = new Date()
  const currentTime = now.getTime()
  
  // Generate some historical data (simplified simulation)
  for (let i = -3; i <= 0; i++) {
    const date = new Date(now.getTime() + i * 24 * 60 * 60 * 1000)
    const timestamp = date.getTime()
    
    // Simulate historical variations based on current thermodynamic state
    const historicalVariation = Math.sin(i * 0.5) * 0.3
    
    data.push({
      date: date.toISOString().split('T')[0],
      timestamp,
      Spirit: Math.max(0, currentData.quantities.Spirit + historicalVariation),
      Essence: Math.max(0, currentData.quantities.Essence + historicalVariation * 0.8),
      Matter: Math.max(0, currentData.quantities.Matter + historicalVariation * 0.6),
      Substance: Math.max(0, currentData.quantities.Substance + historicalVariation * 0.7),
      isForecast: false,
      dayLabel: i === 0 ? "Today" : `${Math.abs(i)} day${Math.abs(i) > 1 ? 's' : ''} ago`
    })
  }
  
  // Generate forecast data based on thermodynamic metrics
  const { thermodynamicMetrics, heat, entropy, reactivity, energy } = currentData
  
  for (let i = 1; i <= days; i++) {
    const date = new Date(now.getTime() + i * 24 * 60 * 60 * 1000)
    const timestamp = date.getTime()
    
    // Calculate forecast trends based on thermodynamic properties
    const timeDecay = Math.exp(-i * 0.1) // Uncertainty increases over time
    
    // Spirit forecast based on Greg's Energy
    const spiritTrend = thermodynamicMetrics.gregsEnergy > 0 ? 1 : -1
    const spiritChange = (spiritTrend * Math.abs(thermodynamicMetrics.gregsEnergy) / 100) * timeDecay
    const spiritForecast = Math.max(0, currentData.quantities.Spirit + spiritChange * i * 0.2)
    
    // Essence forecast based on entropy
    const essenceTrend = entropy < 0.5 ? 1 : entropy > 1.0 ? -1 : 0
    const essenceChange = essenceTrend * (1 - entropy) * timeDecay
    const essenceForecast = Math.max(0, currentData.quantities.Essence + essenceChange * i * 0.15)
    
    // Matter forecast based on reactivity
    const matterTrend = reactivity > 1.0 ? -1 : reactivity < 0.5 ? 1 : 0
    const matterChange = matterTrend * (1 - reactivity) * timeDecay
    const matterForecast = Math.max(0, currentData.quantities.Matter + matterChange * i * 0.18)
    
    // Substance forecast based on heat dynamics
    const substanceTrend = heat > 1.0 ? 1 : heat < 0.3 ? -1 : 0
    const substanceChange = substanceTrend * heat * timeDecay
    const substanceForecast = Math.max(0, currentData.quantities.Substance + substanceChange * i * 0.12)
    
    // Add some controlled randomness for realistic variation
    const randomFactor = (Math.random() - 0.5) * 0.1 * timeDecay
    
    data.push({
      date: date.toISOString().split('T')[0],
      timestamp,
      Spirit: spiritForecast + randomFactor,
      Essence: essenceForecast + randomFactor * 0.8,
      Matter: matterForecast + randomFactor * 0.6,
      Substance: substanceForecast + randomFactor * 0.7,
      isForecast: true,
      dayLabel: i === 1 ? "Tomorrow" : `${i} days ahead`
    })
  }
  
  return data
}

export default function AlchmForecastChart() {
  const [alchemyData, setAlchemyData] = useState<AlchemyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [forecastDays, setForecastDays] = useState(7)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (retryCount > 0) {
          console.log(`Retrying data fetch (attempt ${retryCount})...`);
        }
        
        setLoading(true)
        setError(null)
        
        // Add cache-busting parameter to avoid stale data
        const cacheBuster = `_cb=${Date.now()}`;
        const response = await fetch(`/api/alchm-quantities?${cacheBuster}`, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'Cache-Control': 'no-cache'
          },
          // Set a reasonable timeout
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
        
        setAlchemyData(result)
        setLoading(false)
        setRetryCount(0) // Reset retry count on success
      } catch (err) {
        console.error('Error fetching chart data:', err)
        setError(err instanceof Error ? err.message : 'Unknown error occurred')
        setLoading(false)
        
        // Only retry up to 3 times
        if (retryCount < 3) {
          // Schedule a retry with exponential backoff
          const backoffTime = Math.min(1000 * Math.pow(2, retryCount), 8000);
          console.log(`Will retry in ${backoffTime}ms...`);
          
          const retryTimer = setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, backoffTime);
          
          return () => clearTimeout(retryTimer);
        }
      }
    }

    fetchData()
    
    // Auto-refresh every 2 minutes for chart
    const refreshInterval = setInterval(fetchData, 120000)
    return () => clearInterval(refreshInterval)
  }, [retryCount]) // Add retryCount as a dependency to trigger refetching

  const chartData = useMemo(() => {
    if (!alchemyData) return []
    return generateForecastData(alchemyData, forecastDays)
  }, [alchemyData, forecastDays])

  const currentDataIndex = useMemo(() => {
    return chartData.findIndex(d => !d.isForecast && d.dayLabel === "Today")
  }, [chartData])

  const handleRetry = useCallback(() => {
    setRetryCount(1); // Start retry cycle
  }, []);

  if (loading && retryCount === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-80">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Loading forecast data...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loading && retryCount > 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-80">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Retrying connection (attempt {retryCount}/3)...</p>
            <p className="text-xs text-muted-foreground mt-2">There was a problem with the previous request.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error && !alchemyData) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-80">
          <div className="text-center">
            <Activity className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <p className="text-sm text-red-600 mb-3">{error || "Failed to load data"}</p>
            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
            >
              Try Again
            </button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Alchemical Quantities Forecast
            </CardTitle>
            <CardDescription>
              Historical trends and thermodynamic-based predictions
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {forecastDays} day forecast
            </Badge>
            <select 
              className="text-sm border rounded px-2 py-1"
              value={forecastDays}
              onChange={(e) => setForecastDays(Number(e.target.value))}
            >
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return `${date.getMonth() + 1}/${date.getDate()}`
                }}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                label={{ value: 'Quantity', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              
              {/* Reference line for current time */}
              {currentDataIndex >= 0 && (
                <ReferenceLine 
                  x={chartData[currentDataIndex]?.date} 
                  stroke="#666" 
                  strokeDasharray="2 2"
                  label={{ value: "Now", position: "top" }}
                />
              )}
              
              <Line 
                type="monotone" 
                dataKey="Spirit" 
                stroke="#ef4444" 
                strokeWidth={2}
                dot={{ fill: '#ef4444', strokeWidth: 0, r: 3 }}
                strokeDasharray={(point: any) => point.isForecast ? "5 5" : "0"}
              />
              <Line 
                type="monotone" 
                dataKey="Essence" 
                stroke="#3b82f6" 
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 0, r: 3 }}
                strokeDasharray={(point: any) => point.isForecast ? "5 5" : "0"}
              />
              <Line 
                type="monotone" 
                dataKey="Matter" 
                stroke="#f59e0b" 
                strokeWidth={2}
                dot={{ fill: '#f59e0b', strokeWidth: 0, r: 3 }}
                strokeDasharray={(point: any) => point.isForecast ? "5 5" : "0"}
              />
              <Line 
                type="monotone" 
                dataKey="Substance" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', strokeWidth: 0, r: 3 }}
                strokeDasharray={(point: any) => point.isForecast ? "5 5" : "0"}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="h-4 w-4" />
            <span className="text-sm font-medium">Current Thermodynamic State</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">Kalchm:</span>
              <span className="ml-1 font-mono">
                {isFinite(alchemyData.thermodynamicMetrics.kalchm) 
                  ? alchemyData.thermodynamicMetrics.kalchm.toFixed(2) 
                  : "unstable"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Monica:</span>
              <span className="ml-1 font-mono">
                {isFinite(alchemyData.thermodynamicMetrics.monica) 
                  ? alchemyData.thermodynamicMetrics.monica.toFixed(2) 
                  : "undefined"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Greg's Energy:</span>
              <span className="ml-1 font-mono">
                {alchemyData.thermodynamicMetrics.gregsEnergy.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Dominant:</span>
              <span className="ml-1 font-medium">{alchemyData.dominantElement}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-3 text-xs text-muted-foreground">
          <p className="mb-1">
            <strong>Forecast Methodology:</strong> Predictions based on thermodynamic equilibrium analysis.
          </p>
          <div className="flex flex-wrap gap-4">
            <span>• <strong>Spirit:</strong> Greg's Energy momentum</span>
            <span>• <strong>Essence:</strong> Entropy flow patterns</span>
            <span>• <strong>Matter:</strong> Reactivity stability</span>
            <span>• <strong>Substance:</strong> Heat dynamics</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 