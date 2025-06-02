import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { NextResponse } from "next/server"
import { verifyApiKeys, config } from "../secure-config"
import { fetchPlanetaryPositions, getCurrentDateTimeLocation, extractPlanetaryPositions } from "@/lib/astrologize-api"

export async function POST(req: Request) {
  try {
    // Check if API keys are available
    const apiKeysAvailable = verifyApiKeys()
    
    if (!apiKeysAvailable) {
      // Return a helpful response when API keys are missing
      return NextResponse.json({
        success: false,
        message: "API keys missing. Please set up your environment variables.",
        setup_instructions: "See the README.md and docs/api-keys-guide.md for instructions on setting up API keys.",
        error: "Configuration Error: Missing API keys",
        fallback_response: {
          content: "I'm a planetary agent, but I cannot provide a full response because the API keys are missing. Please set up your environment variables to enable full functionality.",
          planetary_advice: "The stars suggest setting up your API keys to unlock the full cosmic wisdom."
        }
      }, { status: 503 }) // 503 Service Unavailable
    }
    
    const { planet, sign, degree, question, useCurrentPosition } = await req.json()
    
    // Validate inputs when not using current position
    if (useCurrentPosition !== true && (!planet || !sign)) {
      return NextResponse.json({ 
        success: false, 
        error: "Validation Error", 
        message: "Planet and sign are required when not using current positions" 
      }, { status: 400 })
    }
    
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
    return NextResponse.json({ 
      success: false, 
      error: "Failed to process request",
      message: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 })
  }
}
