"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getPlanetaryDignity } from "@/lib/astrological-data"
import { Copy } from "lucide-react"
import { toast } from "sonner"

type Message = {
  role: "user" | "agent"
  content: string
}

type PlanetaryAgentChatProps = {
  defaultPlanet?: string
  defaultSign?: string
  defaultDegree?: string
}

export default function PlanetaryAgentChat({ 
  defaultPlanet = "Sun", 
  defaultSign = "Aries", 
  defaultDegree = "1" 
}: PlanetaryAgentChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [planet, setPlanet] = useState(defaultPlanet)
  const [sign, setSign] = useState(defaultSign)
  const [degree, setDegree] = useState(defaultDegree)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const planets = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"]
  const signs = [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
  ]
  const degrees = Array.from({ length: 30 }, (_, i) => (i + 1).toString())

  // Get the dignity of the current planet in the selected sign
  const dignity = getPlanetaryDignity(planet, sign)

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = { role: "user", content: input }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setLoading(true)

    try {
      const response = await fetch("/api/planetary-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planet, sign, degree, question: input }),
      })

      const data = await response.json()

      if (response.ok) {
        const agentMessage: Message = { role: "agent", content: data.response }
        setMessages((prev) => [...prev, agentMessage])
      } else {
        // Handle specific error cases
        if (data.error === "Configuration Error: Missing API keys") {
          const errorMessage: Message = {
            role: "agent",
            content: "Unable to respond because API keys are missing. Please check your .env file and ensure API keys are properly configured.",
          }
          setMessages((prev) => [...prev, errorMessage])
        } else {
          console.error("API Error:", data.error, data.message);
          const errorMessage: Message = {
            role: "agent",
            content: `Error: ${data.message || data.error || "Unknown error occurred"}`,
          }
          setMessages((prev) => [...prev, errorMessage])
        }
      }
    } catch (error) {
      console.error("Error:", error)
      const errorMessage: Message = {
        role: "agent",
        content: "Sorry, I encountered an error while processing your request. Please check the console for more details.",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  // Get background color based on dignity
  const getDignityColor = () => {
    switch (dignity) {
      case "domicile":
        return "bg-green-50 dark:bg-green-950"
      case "exaltation":
        return "bg-blue-50 dark:bg-blue-950"
      case "detriment":
        return "bg-red-50 dark:bg-red-950"
      case "fall":
        return "bg-orange-50 dark:bg-orange-950"
      default:
        return "bg-gray-50 dark:bg-gray-900"
    }
  }

  // Get text for dignity status
  const getDignityText = () => {
    switch (dignity) {
      case "domicile":
        return "In Domicile (Strong)"
      case "exaltation":
        return "Exalted (Very Strong)"
      case "detriment":
        return "In Detriment (Challenged)"
      case "fall":
        return "In Fall (Very Challenged)"
      default:
        return "Peregrine (Neutral)"
    }
  }

  return (
    <Card className={`w-full max-w-3xl mx-auto ${getDignityColor()} transition-colors duration-500`}>
      <CardHeader>
        <CardTitle className="text-center">
          {planet} in {sign} {degree}°
        </CardTitle>
        <div className="text-center text-sm font-medium mt-1">{getDignityText()}</div>
        <div className="flex flex-wrap gap-2 mt-4 justify-center">
          <Select value={planet} onValueChange={setPlanet}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Planet" />
            </SelectTrigger>
            <SelectContent>
              {planets.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sign} onValueChange={setSign}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Sign" />
            </SelectTrigger>
            <SelectContent>
              {signs.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={degree} onValueChange={setDegree}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Degree" />
            </SelectTrigger>
            <SelectContent>
              {degrees.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}°
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="h-[400px] overflow-y-auto border rounded-md p-4 mb-4 bg-white dark:bg-gray-950">
        {messages.length === 0 ? (
          <div className="text-center text-muted-foreground h-full flex items-center justify-center">
            Ask the {planet} in {sign} for guidance
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`mb-4 p-3 rounded-lg ${
                  msg.role === "user" ? "bg-primary/10 ml-auto max-w-[80%]" : "bg-secondary/10 mr-auto max-w-[80%] relative"
                }`}
              >
                {msg.content}
                {msg.role === "agent" && (
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-1 right-1 h-6 w-6 opacity-50 hover:opacity-100"
                    onClick={() => {
                      navigator.clipboard.writeText(msg.content);
                      toast.success("Copied to clipboard");
                    }}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </CardContent>

      <CardFooter>
        <form onSubmit={handleSubmit} className="w-full flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your question..."
            disabled={loading}
            className="flex-1"
          />
          <Button type="submit" disabled={loading}>
            {loading ? "Consulting..." : "Send"}
          </Button>
        </form>
      </CardFooter>
    </Card>
  )
}
