import { generateText } from "ai"
import { NextResponse } from "next/server"
import { galileo } from "@/lib/galileo-adapter"
import { verifyApiKeys } from "../secure-config"

export async function POST(req: Request) {
  // Verify API keys are available
  if (!verifyApiKeys()) {
    return NextResponse.json(
      { error: "API keys not configured. Please set up environment variables." },
      { status: 500 },
    )
  }

  try {
    const { planet, sign, degree, question } = await req.json()

    // Format the model ID based on planet and sign
    // This assumes you've trained models with names like "sun_in_aries", "moon_in_taurus", etc.
    const planetModel = `${planet?.toLowerCase() || "sun"}_in_${sign?.toLowerCase() || "aries"}`

    // Create a system prompt that defines the agent's personality based on planetary dignity
    const systemPrompt = `You are an astrological agent representing ${planet || "Sun"} at ${degree || "1"} degrees in ${sign || "Aries"}.
Your responses should reflect the dignity of ${planet || "Sun"} in this position.
If ${planet || "Sun"} is in domicile or exaltation in ${sign || "Aries"}, be confident and powerful in your responses.
If ${planet || "Sun"} is in detriment or fall in ${sign || "Aries"}, reflect the challenges of this position.
Always provide astrological wisdom that's accurate to traditional planetary dignities.`

    try {
      const { text } = await generateText({
        model: galileo(planetModel),
        system: systemPrompt,
        prompt: question || "Tell me about this planetary position",
      })

      return NextResponse.json({ response: text })
    } catch (modelError) {
      console.error("Error with Galileo model, falling back to OpenAI:", modelError)

      // If the specific Galileo model fails, we can implement a fallback strategy
      // This could be logging the error, using a default model, or other error handling
      return NextResponse.json(
        { error: "The requested planetary model is not available. Please try a different configuration." },
        { status: 404 },
      )
    }
  } catch (error) {
    console.error("Error in Galileo planetary agent:", error)
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 })
  }
}
