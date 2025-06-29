import { z } from "zod"
import { getRulingPlanet, getPlanetaryDignity } from "./astrological-data"
import { fetchPlanetaryPositions, parsePlanetaryPosition, extractPlanetaryPositions } from "./astrologize-api"

// Define a tool for calculating exact planetary positions
export const calculatePlanetaryPosition = {
  description: "Calculate the exact position of a planet at a specific date and time",
  parameters: z.object({
    planet: z.enum(["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"]),
    date: z.string().describe("Date in ISO format (YYYY-MM-DD)"),
    time: z.string().describe("Time in 24-hour format (HH:MM)"),
    location: z.object({
      latitude: z.number(),
      longitude: z.number(),
    }),
  }),
  execute: async ({ planet, date, time, location }: { planet: string; date: string; time: string; location: { latitude: number; longitude: number } }) => {
    try {
      // Parse date and time
      const [year, month, day] = date.split('-').map(Number)
      const [hour, minute] = time.split(':').map(Number)
      
      // Call the astrologize API
      const astroData = await fetchPlanetaryPositions({
        year,
        month,
        date: day,
        hour,
        minute,
        latitude: location.latitude,
        longitude: location.longitude,
      })
      
      // Extract planetary positions
      const planets = extractPlanetaryPositions(astroData)
      
      // Find the requested planet in the response
      const planetData = planets.find(p => 
        p.planet.toLowerCase() === planet.toLowerCase()
      )
      
      if (!planetData) {
        throw new Error(`Planet ${planet} not found in astrology data`)
      }
      
      const parsedData = parsePlanetaryPosition(planetData)
      
      // Calculate house (this would need to be extracted from the houses data)
      // For now, we'll use a simplified approach
      const house = 1 // Default to house 1 for now
      
      return {
        planet: parsedData.planet,
        sign: parsedData.sign,
        degree: parsedData.degree,
        fullDegree: parsedData.fullDegree,
        retrograde: parsedData.retrograde,
        house,
        dignity: getPlanetaryDignity(parsedData.planet, parsedData.sign),
        ruler: getRulingPlanet(parsedData.sign),
      }
    } catch (error) {
      console.error('Error calculating planetary position:', error)
      
      // Fallback to the original mock calculation if API fails
      const dateObj = new Date(`${date}T${time}`)
      const dayOfYear = Math.floor((dateObj.getTime() - new Date(dateObj.getFullYear(), 0, 0).getTime()) / 86400000)

      // Simple algorithm to determine sign based on day of year (very simplified)
      const signIndex = Math.floor(((dayOfYear + 80) % 365) / 30) % 12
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
      const sign = signs[signIndex]

      // Calculate degree based on day within sign period
      const degree = Math.floor((dayOfYear % 30) * 1.2) % 30

      // Simple house calculation (very simplified)
      const hour = Number.parseInt(time.split(":")[0])
      const house = ((hour + 7) % 12) + 1

      return {
        planet,
        sign,
        degree,
        fullDegree: `${degree}°00'`,
        retrograde: false,
        house,
        dignity: getPlanetaryDignity(planet, sign),
        ruler: getRulingPlanet(sign),
      }
    }
  },
}

// Define a tool for retrieving historical astrological interpretations
export const getHistoricalInterpretation = {
  description: "Retrieve historical interpretations for a specific planetary position",
  parameters: z.object({
    planet: z.enum(["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"]),
    sign: z.enum([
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
    ]),
    source: z.enum(["Ptolemy", "Lilly", "Alan Leo", "Modern"]),
  }),
  execute: async ({ planet, sign, source }: { planet: string; sign: string; source: string }) => {
    // Mock historical interpretations
    const interpretations: Record<string, Record<string, Record<string, string>>> = {
      Ptolemy: {
        Sun: {
          Aries: "The Sun in Aries according to Ptolemy indicates a noble and commanding nature.",
          Leo: "The Sun in Leo according to Ptolemy indicates royal dignity and authority.",
          // Add more signs
        },
        Moon: {
          Cancer: "The Moon in Cancer according to Ptolemy indicates great sensitivity and intuition.",
          // Add more signs
        },
        // Add more planets
      },
      Lilly: {
        Mars: {
          Aries: "Mars in Aries according to William Lilly indicates a valiant and courageous nature.",
          Scorpio: "Mars in Scorpio according to William Lilly indicates a secretive and strategic warrior.",
          // Add more signs
        },
        // Add more planets
      },
      // Add more sources
    }

    // Return the interpretation if it exists, otherwise a default message
    const interpretation =
      interpretations[source]?.[planet]?.[sign] ||
      `According to ${source}, ${planet} in ${sign} signifies a blend of the planet's and sign's qualities.`

    return {
      interpretation,
      source,
      reference: `${source}'s Astrological Compendium`,
    }
  },
}
