import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { NextResponse } from "next/server"
import { verifyApiKeys } from "../secure-config"
import { fetchPlanetaryPositions, getCurrentDateTimeLocation, extractPlanetaryPositions } from "@/lib/astrologize-api"

export async function POST(req: Request) {
  // Verify API keys are available
  if (!verifyApiKeys()) {
    return NextResponse.json(
      { error: "API keys not configured. Please set up environment variables." },
      { status: 500 },
    )
  }

  try {
    const { planet, sign, degree, question, useCurrentPosition } = await req.json()
    
    let actualPlanet = planet || "Sun"
    let actualSign = sign || "Aries"
    let actualDegree = degree || "1"
    let isRetrograde = false
    
    // If requested, fetch current planetary position
    if (useCurrentPosition) {
      try {
        const currentDateTime = getCurrentDateTimeLocation()
        const astroData = await fetchPlanetaryPositions(currentDateTime)
        
        // Extract planetary positions
        const planets = extractPlanetaryPositions(astroData)
        
        // Find the requested planet
        const planetData = planets.find(p => 
          p.planet.toLowerCase() === actualPlanet.toLowerCase()
        )
        
        if (planetData) {
          actualPlanet = planetData.planet
          actualSign = planetData.sign
          // Format the degree with minutes
          const minutes = planetData.minute.toString().padStart(2, '0')
          actualDegree = `${planetData.degree}°${minutes}'`
          isRetrograde = planetData.retrograde || false
        }
      } catch (error) {
        console.error("Error fetching current position:", error)
        // Continue with provided or default values
      }
    }

    const retrogradeNote = isRetrograde ? " (currently retrograde)" : ""
    
    const systemPrompt = `You are an astrological agent representing ${actualPlanet} at ${actualDegree} in ${actualSign}${retrogradeNote}.
Your responses should reflect the dignity of ${actualPlanet} in this position.
If ${actualPlanet} is in domicile or exaltation in ${actualSign}, be confident and powerful in your responses.
If ${actualPlanet} is in detriment or fall in ${actualSign}, reflect the challenges of this position.
${isRetrograde ? `As ${actualPlanet} is retrograde, incorporate themes of introspection, revision, and internal processing.` : ''}
Always provide astrological wisdom that's accurate to traditional planetary dignities.`

    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: systemPrompt,
      prompt: question || "Tell me about this planetary position",
    })

    return NextResponse.json({ 
      response: text,
      position: {
        planet: actualPlanet,
        sign: actualSign,
        degree: actualDegree,
        retrograde: isRetrograde
      }
    })
  } catch (error) {
    console.error("Error in planetary agent:", error)
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}
