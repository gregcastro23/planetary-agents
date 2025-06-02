import { NextResponse } from "next/server"
import { verifyApiKeys, config } from "../secure-config"
import { galileo } from "@/lib/galileo-adapter"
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
          content: "I'm a Galileo-powered planetary agent, but I cannot provide a full response because the API keys are missing. Please set up your environment variables to enable full functionality.",
          planetary_advice: "The stars suggest setting up your API keys to unlock the full cosmic wisdom."
        }
      }, { status: 503 }) // 503 Service Unavailable
    }
    
    // Process the request with the original logic
    const { planet, sign, degree, question, useCurrentPosition } = await req.json()
    
    // Validate inputs
    if (useCurrentPosition !== true && (!planet || !sign)) {
      return NextResponse.json({ 
        success: false, 
        error: "Validation Error", 
        message: "Planet and sign are required when not using current positions" 
      }, { status: 400 })
    }
    
    // Get planetary positions (current or from parameters)
    let planetaryData
    if (useCurrentPosition) {
      const params = getCurrentDateTimeLocation()
      const response = await fetchPlanetaryPositions(params)
      planetaryData = extractPlanetaryPositions(response)
    } else {
      // Use provided position
      planetaryData = [{
        planet: planet || "Sun",
        sign: sign || "Aries",
        degree: degree || 0,
        minute: 0,
        position: 0,
        retrograde: false
      }]
    }
    
    // Format planetary data for context
    const formattedPositions = planetaryData
      .map(p => `${p.planet} in ${p.sign} at ${p.degree}°${p.minute}'${p.retrograde ? ' (Retrograde)' : ''}`)
      .join("\n")
    
    // Use Galileo model
    const model = galileo("astro-wisdom")
    
    const systemPrompt = `
      You are a wise astrological agent with deep knowledge of the planets and their influences.
      Use the following planetary positions in your analysis:
      ${formattedPositions}
      
      Provide insightful, meaningful guidance based on astrological wisdom.
      Be profound yet practical, and relate your advice to the planetary positions.
    `
    
    const response = await model.generateText({
      system: systemPrompt,
      prompt: question || "What guidance do the planets offer me today?",
      temperature: 0.7,
      maxTokens: 500
    })
    
    return NextResponse.json({
      success: true,
      response: {
        content: response.text,
        planetary_positions: planetaryData
      }
    })
    
  } catch (error) {
    console.error("Error in Galileo planetary agent:", error)
    return NextResponse.json({ 
      success: false, 
      error: "Failed to process request",
      message: error instanceof Error ? error.message : "Unknown error" 
    }, { status: 500 })
  }
}
