"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [iframeError, setIframeError] = useState(false)
  const [showFallback, setShowFallback] = useState(false)

  useEffect(() => {
    // Set a timeout to show fallback if iframe doesn't load
    const timer = setTimeout(() => {
      setShowFallback(true)
    }, 15000) // 15 second timeout

    return () => clearTimeout(timer)
  }, [])

  const handleIframeError = () => {
    setIframeError(true)
    setShowFallback(true)
  }

  if (iframeError || showFallback) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-[calc(100vh-64px)] p-8">
        <Card className="max-w-2xl w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <AlertCircle className="h-8 w-8 text-amber-500" />
            </div>
            <CardTitle className="text-2xl">Connection Issue</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-6">
            <p className="text-muted-foreground">
              The external test page is temporarily unavailable. You can still access all our advanced features:
            </p>
            
            <div className="grid gap-4 md:grid-cols-2">
              <Link href="/planetary-agents/alchm-quantities">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                  <span className="font-semibold">Alchemical Quantities</span>
                  <span className="text-sm text-muted-foreground">Thermodynamic calculations & forecasting</span>
                </Button>
              </Link>
              
              <Link href="/chart-of-the-moment">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                  <span className="font-semibold">Chart of the Moment</span>
                  <span className="text-sm text-muted-foreground">Real-time planetary positions</span>
                </Button>
              </Link>
              
              <Link href="/planetary-agents/galileo">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                  <span className="font-semibold">Galileo Agents</span>
                  <span className="text-sm text-muted-foreground">AI-powered planetary analysis</span>
                </Button>
              </Link>
              
              <Link href="/chart-interpreter">
                <Button variant="outline" className="w-full h-20 flex flex-col gap-2">
                  <span className="font-semibold">Chart Interpreter</span>
                  <span className="text-sm text-muted-foreground">Advanced astrological insights</span>
                </Button>
              </Link>
            </div>

            <Button 
              onClick={() => window.location.reload()} 
              className="mt-6"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center w-full h-[calc(100vh-64px)]">
      <iframe 
        src="https://alchm.xyz/test" 
        className="w-full h-full border-none"
        title="alchm.xyz test website"
        sandbox="allow-scripts allow-same-origin allow-forms"
        loading="eager"
        onError={handleIframeError}
        onLoad={() => setShowFallback(false)}
      />
    </div>
  )
} 