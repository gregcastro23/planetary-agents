import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { NextResponse } from "next/server"
import { calculatePlanetaryPosition, getHistoricalInterpretation } from "@/lib/astrological-tools"
import { verifyApiKeys } from "../secure-config"

export async function POST(req: Request) {
  try {
    if (!verifyApiKeys()) {
      return NextResponse.json({
        response: "I'm an advanced astrological agent, but my celestial connection (API keys) is missing. Please set up the environment variables to receive my wisdom.",
        error: "Configuration Error"
      }, { status: 503 })
    }

    const { query, birthData } = await req.json()

    const { text } = await generateText({
      model: openai("gpt-4o"),
      system:
        "You are an advanced astrological agent with access to precise astronomical calculations and historical texts.",
      prompt: query || "Tell me about my chart",
      tools: {
        calculatePlanetaryPosition,
        getHistoricalInterpretation,
      },
    })

    return NextResponse.json({ response: text })
  } catch (error) {
    console.error("Error in advanced agent:", error)
    return NextResponse.json({ 
      response: "I am experiencing cosmic interference and cannot provide a reading at this time.",
      error: "Failed to process request" 
    }, { status: 500 })
  }
}
