import { NextResponse } from "next/server"
import { generateAlchmForCurrentMoment } from "@/lib/alchemizer"

export const dynamic = "force-dynamic"
export const revalidate = 0

// In-memory cache for quick access to recent results
const CACHE_DURATION = 30 * 1000; // 30 seconds cache
let cachedData: any = null;
let lastCacheTime: number = 0;

export async function GET() {
  try {
    console.log("API: alchm-quantities endpoint called")
    
    // Check if we have a valid cached response
    const now = Date.now();
    if (cachedData && (now - lastCacheTime < CACHE_DURATION)) {
      console.log("API: Returning cached alchm quantities data");
      return NextResponse.json(cachedData, {
        headers: {
          "Cache-Control": "public, max-age=10, s-maxage=30",
          "Content-Type": "application/json"
        }
      });
    }
    
    // Generate alchemical data for the current moment
    const alchmData = await generateAlchmForCurrentMoment()
    
    // Validate the response data
    if (!alchmData || typeof alchmData !== 'object') {
      console.error("API: Invalid alchm data format:", alchmData)
      return NextResponse.json(
        { error: "Invalid data format returned from alchemizer" },
        { status: 500 }
      )
    }
    
    // Extract the specific Alchemy Effects that we want to return
    const quantities = {
      Spirit: alchmData?.['Alchemy Effects']?.['Total Spirit'] || 0,
      Essence: alchmData?.['Alchemy Effects']?.['Total Essence'] || 0,
      Matter: alchmData?.['Alchemy Effects']?.['Total Matter'] || 0,
      Substance: alchmData?.['Alchemy Effects']?.['Total Substance'] || 0,
      DayEssence: alchmData?.['Alchemy Effects']?.['Total Day Essence'] || 0,
      NightEssence: alchmData?.['Alchemy Effects']?.['Total Night Essence'] || 0
    }
    
    // Include some additional data that may be useful for the client
    const responseData = {
      quantities,
      dominantElement: alchmData?.['Dominant Element'] || "",
      heat: alchmData?.['Heat'] || 0,
      entropy: alchmData?.['Entropy'] || 0,
      reactivity: alchmData?.['Reactivity'] || 0,
      energy: alchmData?.['Energy'] || 0,
      sunSign: alchmData?.['Sun Sign'] || "",
      chartRuler: alchmData?.['Chart Ruler'] || "",
      thermodynamicMetrics: {
        kalchm: alchmData?.['Thermodynamic Metrics']?.['Kalchm'] || NaN,
        monica: alchmData?.['Thermodynamic Metrics']?.['Monica'] || NaN,
        gregsEnergy: alchmData?.['Thermodynamic Metrics']?.['Gregs Energy'] || 0,
        elementValues: alchmData?.['Thermodynamic Metrics']?.['Element Values'] || { Fire: 0, Water: 0, Air: 0, Earth: 0 }
      },
      timestamp: new Date().toISOString()
    }
    
    // Update the cache
    cachedData = responseData;
    lastCacheTime = now;
    
    console.log("API: Successfully generated alchm quantities")
    
    return NextResponse.json(responseData, {
      headers: {
        "Cache-Control": "public, max-age=10, s-maxage=30",
        "Content-Type": "application/json"
      }
    })
  } catch (error) {
    console.error("API Error generating Alchm quantities:", error)
    
    // Provide a fallback response with empty data when possible
    const fallbackResponse = {
      quantities: {
        Spirit: 5,
        Essence: 5,
        Matter: 5,
        Substance: 5,
        DayEssence: 3,
        NightEssence: 3
      },
      dominantElement: "Fire",
      heat: 0.5,
      entropy: 0.5,
      reactivity: 0.5,
      energy: 0.5,
      sunSign: "Aries",
      chartRuler: "Mars",
      thermodynamicMetrics: {
        kalchm: 1.0,
        monica: 1.0,
        gregsEnergy: 0,
        elementValues: { Fire: 25, Water: 25, Air: 25, Earth: 25 }
      },
      timestamp: new Date().toISOString(),
      isErrorFallback: true,
      error: error instanceof Error ? error.message : String(error)
    };
    
    return NextResponse.json(fallbackResponse, {
      status: 200, // Return 200 with fallback data instead of 500
      headers: {
        "Cache-Control": "public, max-age=5",
        "Content-Type": "application/json"
      }
    })
  }
} 