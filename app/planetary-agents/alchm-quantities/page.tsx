'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Flame, Droplets, Wind, Mountain, AlertTriangle } from "lucide-react"
import { Suspense } from "react"
import AlchmQuantitiesDisplay from "@/components/alchm-quantities-display"
import AlchmQuantitiesTrends from "@/components/alchm-quantities-trends"
import ThermodynamicMetricsDisplay from "@/components/thermodynamic-metrics-display"

// Error banner for API connectivity issues
function ApiErrorBanner() {
  return (
    <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6">
      <div className="flex">
        <div className="flex-shrink-0">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
        </div>
        <div className="ml-3">
          <p className="text-sm text-amber-700">
            <span className="font-medium">API Connection Issues:</span> The planetary agents are experiencing temporary disruptions
            in their connection to astrological data sources. Data may be limited or unavailable.
          </p>
          <div className="mt-2">
            <a
              href="https://github.com/AlchmNFT/Planetary-Agents#troubleshooting"
              className="text-xs text-amber-700 underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              View troubleshooting steps
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AlchmQuantitiesPage() {
  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold text-center mb-4">Advanced Alchemical Analysis</h1>
      <p className="text-center mb-2 max-w-3xl mx-auto text-lg">
        Real-time thermodynamic analysis combining traditional alchemical wisdom with quantum mechanics principles.
        This system calculates Spirit, Essence, Matter, and Substance quantities alongside advanced metrics including 
        the <strong>Kalchm equilibrium constant</strong> and <strong>Monica stability coefficient</strong>.
      </p>
      <p className="text-center mb-8 max-w-2xl mx-auto text-muted-foreground">
        All calculations are derived from current planetary positions and updated in real-time, 
        providing both immediate values and predictive forecasting based on thermodynamic principles.
      </p>

      {/* Uncomment this banner when needed for global API issues */}
      {/* <ApiErrorBanner /> */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5" />
              Current Alchm Quantities
            </CardTitle>
            <CardDescription>
              Real-time values calculated from planetary positions and elemental influences
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>}>
              <AlchmQuantitiesDisplay />
            </Suspense>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mountain className="h-5 w-5" />
              Thermodynamic Forecasting
            </CardTitle>
            <CardDescription>
              Predictive analysis based on planetary movements and thermodynamic stability
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>}>
              <AlchmQuantitiesTrends />
            </Suspense>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wind className="h-5 w-5" />
            Advanced Thermodynamic Metrics
          </CardTitle>
          <CardDescription>
            Quantum alchemical calculations including Kalchm constant, Monica coefficient, and elemental equilibrium analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>}>
            <ThermodynamicMetricsDisplay />
          </Suspense>
        </CardContent>
      </Card>

      {/* Enhanced methodology section */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="h-5 w-5" />
            Methodology & Scientific Framework
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Core Alchemical Principles</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• <strong>Spirit</strong>: Solar-Martian energy confluence (cosmic fire)</li>
                <li>• <strong>Essence</strong>: Lunar-Venusian harmony (life principle)</li>
                <li>• <strong>Matter</strong>: Saturnian-Martian density (physical substrate)</li>
                <li>• <strong>Substance</strong>: Mercurial-Neptunian fluidity (ethereal medium)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Thermodynamic Framework</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• <strong>Kalchm</strong>: Equilibrium constant for alchemical reactions</li>
                <li>• <strong>Monica</strong>: Stability coefficient for system transformation</li>
                <li>• <strong>Greg's Energy</strong>: Net thermodynamic potential</li>
                <li>• <strong>Elemental Balance</strong>: Fire, Water, Air, Earth distribution</li>
              </ul>
            </div>
          </div>
          <div className="pt-4 border-t">
            <h4 className="font-semibold mb-2">Planetary Integration</h4>
            <p className="text-sm text-muted-foreground">
              This system integrates real-time planetary positions with hermetic principles and modern thermodynamics. 
              Each celestial body contributes weighted influence based on astrological dignity, elemental correspondence, 
              and mathematical relationships derived from orbital mechanics. The resulting calculations provide both 
              immediate alchemical states and predictive modeling for transformation processes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 