"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AlchmQuantitiesTrends() {
  const [forecastDays, setForecastDays] = useState(3)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm font-medium text-muted-foreground">
          Token Quantity Forecast
        </div>
        <select 
          className="p-1 border rounded text-sm"
          value={forecastDays}
          onChange={(e) => setForecastDays(Number(e.target.value))}
        >
          <option value={3}>3 Day Forecast</option>
          <option value={7}>7 Day Forecast</option>
          <option value={14}>14 Day Forecast</option>
          <option value={30}>30 Day Forecast</option>
        </select>
      </div>
      
      <Tabs defaultValue="3day">
        <TabsList className="mb-4">
          <TabsTrigger value="3day">3 Day Forecast</TabsTrigger>
          <TabsTrigger value="7day">7 Day Forecast</TabsTrigger>
          <TabsTrigger value="14day">14 Day Forecast</TabsTrigger>
          <TabsTrigger value="30day">30 Day Forecast</TabsTrigger>
        </TabsList>
        <TabsContent value="3day" className="py-4">
          <div className="text-center py-8">
            <h3 className="text-xl font-semibold mb-4">Calculating token forecasts based on planetary movements...</h3>
            <p className="text-muted-foreground mb-8">
              Planetary Agents Analysis: The chart shows the projected token quantities based on planetary movements.
            </p>
            <ul className="text-left max-w-2xl mx-auto space-y-2">
              <li>• <span className="text-red-500 font-medium">Spirit</span> follows Mars and Sun cycles, peaking during conjunctions.</li>
              <li>• <span className="text-blue-500 font-medium">Essence</span> follows lunar and Venus cycles, with lunar phase sensitivity.</li>
              <li>• <span className="text-amber-700 font-medium">Matter</span> follows Saturn and Mars cycles, stabilizing during planetary stations.</li>
              <li>• <span className="text-purple-500 font-medium">Substance</span> follows Mercury and Neptune cycles, varying with retrogrades.</li>
            </ul>
          </div>
        </TabsContent>
        <TabsContent value="7day" className="py-4">
          <div className="text-center py-8">
            <h3 className="text-xl font-semibold mb-4">Calculating 7-day token forecasts...</h3>
            <p className="text-muted-foreground">Data will appear here once calculated</p>
          </div>
        </TabsContent>
        <TabsContent value="14day" className="py-4">
          <div className="text-center py-8">
            <h3 className="text-xl font-semibold mb-4">Calculating 14-day token forecasts...</h3>
            <p className="text-muted-foreground">Data will appear here once calculated</p>
          </div>
        </TabsContent>
        <TabsContent value="30day" className="py-4">
          <div className="text-center py-8">
            <h3 className="text-xl font-semibold mb-4">Calculating 30-day token forecasts...</h3>
            <p className="text-muted-foreground">Data will appear here once calculated</p>
          </div>
        </TabsContent>
      </Tabs>
      
      <div className="text-sm text-muted-foreground mt-4">
        <p>
          <span className="font-semibold">Planetary Agents Analysis:</span> The chart shows the projected token quantities based on planetary movements.
        </p>
        <ul className="list-disc pl-5 mt-2 space-y-1">
          <li><span className="text-red-500 font-medium">Spirit</span> follows Mars and Sun cycles, peaking during conjunctions.</li>
          <li><span className="text-blue-500 font-medium">Essence</span> follows lunar and Venus cycles, with lunar phase sensitivity.</li>
          <li><span className="text-amber-700 font-medium">Matter</span> follows Saturn and Mars cycles, stabilizing during planetary stations.</li>
          <li><span className="text-purple-500 font-medium">Substance</span> follows Mercury and Neptune cycles, varying with retrogrades.</li>
        </ul>
      </div>
    </div>
  )
} 