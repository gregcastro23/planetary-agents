"use client"

import { useState, useEffect } from "react"
import { Zap, TrendingUp, Activity, Calculator, Flame, Droplets, Wind, Mountain, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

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
  timestamp: string
}

function MetricDisplay({ 
  value, 
  icon, 
  name, 
  color, 
  description,
  format = "number"
}: { 
  value: number
  icon: React.ReactNode
  name: string
  color: string
  description: string
  format?: "number" | "scientific" | "percentage"
}) {
  const formatValue = (val: number) => {
    if (isNaN(val) || !isFinite(val)) return "N/A"
    
    switch (format) {
      case "scientific":
        return Math.abs(val) > 1000 || Math.abs(val) < 0.001 ? val.toExponential(2) : val.toFixed(4)
      case "percentage":
        return `${val.toFixed(1)}%`
      default:
        return val.toFixed(4)
    }
  }

  const colorClasses = {
    red: "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
    blue: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300",
    amber: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300",
    purple: "border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-300",
    green: "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-300",
    cyan: "border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950 dark:text-cyan-300"
  }

  return (
    <Card className={`transition-all duration-300 hover:scale-105 ${colorClasses[color as keyof typeof colorClasses]}`}>
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-full bg-white/50 dark:bg-black/20">
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{name}</p>
            <p className="text-2xl font-bold">{formatValue(value)}</p>
            <p className="text-xs opacity-75 mt-1">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ElementDisplay({ 
  value, 
  icon, 
  name, 
  color 
}: { 
  value: number
  icon: React.ReactNode
  name: string
  color: string
}) {
  const colorClasses = {
    red: "bg-red-500",
    blue: "bg-blue-500",
    amber: "bg-amber-500",
    purple: "bg-purple-500"
  }

  return (
    <div className="flex items-center space-x-3 p-3 rounded-lg border bg-card">
      <div className={`p-2 rounded-full text-white ${colorClasses[color as keyof typeof colorClasses]}`}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">{name}</p>
        <div className="flex items-center space-x-2">
          <div className="flex-1 bg-gray-200 rounded-full h-2 dark:bg-gray-700">
            <div 
              className={`h-2 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}
              style={{ width: `${Math.min(value, 100)}%` }}
            />
          </div>
          <span className="text-sm font-mono">{value.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  )
}

export default function ThermodynamicMetricsDisplay() {
  const [data, setData] = useState<AlchemyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch('/api/alchm-quantities', {
          cache: 'no-store'
        })
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const result = await response.json()
        setData(result)
      } catch (err) {
        console.error('Error fetching thermodynamic data:', err)
        setError(err instanceof Error ? err.message : 'Unknown error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-sm text-muted-foreground">Calculating thermodynamic metrics...</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[200px] p-6 border rounded-lg bg-gray-50 dark:bg-gray-900">
        <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
        <h3 className="text-lg font-medium text-center">Calculation Error</h3>
        <p className="text-sm text-center text-muted-foreground mt-2">
          {error || "Unable to calculate thermodynamic metrics. Please try again later."}
        </p>
      </div>
    )
  }

  const { thermodynamicMetrics } = data

  return (
    <div className="space-y-6">
      {/* Primary Thermodynamic Metrics */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Calculator className="h-5 w-5 mr-2" />
          Advanced Alchemical Metrics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricDisplay 
            value={thermodynamicMetrics.kalchm} 
            icon={<Zap className="h-5 w-5" />} 
            name="Kalchm" 
            color="purple"
            description="Equilibrium constant"
            format="scientific"
          />
          <MetricDisplay 
            value={thermodynamicMetrics.monica} 
            icon={<TrendingUp className="h-5 w-5" />} 
            name="Monica Constant" 
            color="cyan"
            description="Thermodynamic stability"
            format="scientific"
          />
          <MetricDisplay 
            value={thermodynamicMetrics.gregsEnergy} 
            icon={<Activity className="h-5 w-5" />} 
            name="Greg's Energy" 
            color="green"
            description="Net energetic potential"
            format="number"
          />
        </div>
      </div>

      {/* Elemental Composition */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Wind className="h-5 w-5 mr-2" />
          Elemental Composition
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <ElementDisplay 
            value={thermodynamicMetrics.elementValues.Fire} 
            icon={<Flame className="h-4 w-4" />} 
            name="Fire" 
            color="red"
          />
          <ElementDisplay 
            value={thermodynamicMetrics.elementValues.Water} 
            icon={<Droplets className="h-4 w-4" />} 
            name="Water" 
            color="blue"
          />
          <ElementDisplay 
            value={thermodynamicMetrics.elementValues.Air} 
            icon={<Wind className="h-4 w-4" />} 
            name="Air" 
            color="purple"
          />
          <ElementDisplay 
            value={thermodynamicMetrics.elementValues.Earth} 
            icon={<Mountain className="h-4 w-4" />} 
            name="Earth" 
            color="amber"
          />
        </div>
      </div>

      {/* Calculation Notes */}
      <div className="bg-muted/50 rounded-lg p-4">
        <h4 className="font-medium mb-2">Calculation Notes</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Kalchm = (Spirit^Spirit × Essence^Essence) / (Matter^Matter × Substance^Substance)</li>
          <li>• Monica = -Greg's Energy / (Reactivity × ln(Kalchm))</li>
          <li>• Greg's Energy = Heat - (Entropy × Reactivity)</li>
          <li>• Values marked "N/A" indicate mathematical undefined results</li>
        </ul>
      </div>
    </div>
  )
} 