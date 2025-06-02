// Planetary dignities data
export const planetaryDignities = {
  Sun: {
    domicile: ["Leo"],
    exaltation: ["Aries"],
    detriment: ["Aquarius"],
    fall: ["Libra"],
  },
  Moon: {
    domicile: ["Cancer"],
    exaltation: ["Taurus"],
    detriment: ["Capricorn"],
    fall: ["Scorpio"],
  },
  Mercury: {
    domicile: ["Gemini", "Virgo"],
    exaltation: ["Virgo"], // Some traditions
    detriment: ["Sagittarius", "Pisces"],
    fall: ["Pisces"], // Some traditions
  },
  Venus: {
    domicile: ["Taurus", "Libra"],
    exaltation: ["Pisces"],
    detriment: ["Scorpio", "Aries"],
    fall: ["Virgo"],
  },
  Mars: {
    domicile: ["Aries", "Scorpio"],
    exaltation: ["Capricorn"],
    detriment: ["Libra", "Taurus"],
    fall: ["Cancer"],
  },
  Jupiter: {
    domicile: ["Sagittarius", "Pisces"],
    exaltation: ["Cancer"],
    detriment: ["Gemini", "Virgo"],
    fall: ["Capricorn"],
  },
  Saturn: {
    domicile: ["Capricorn", "Aquarius"],
    exaltation: ["Libra"],
    detriment: ["Cancer", "Leo"],
    fall: ["Aries"],
  },
  Uranus: {
    domicile: ["Aquarius"], // Modern rulership
    exaltation: ["Scorpio"], // Some modern systems
    detriment: ["Leo"],
    fall: ["Taurus"],
  },
  Neptune: {
    domicile: ["Pisces"], // Modern rulership
    exaltation: ["Cancer"], // Some modern systems
    detriment: ["Virgo"],
    fall: ["Capricorn"],
  },
  Pluto: {
    domicile: ["Scorpio"], // Modern rulership
    exaltation: ["Leo"], // Some modern systems
    detriment: ["Taurus"],
    fall: ["Aquarius"],
  },
}

// Get the dignity of a planet in a specific sign
export function getPlanetaryDignity(planet: string, sign: string): string {
  const dignities = planetaryDignities[planet as keyof typeof planetaryDignities]

  if (!dignities) return "peregrine"

  if (dignities.domicile.includes(sign)) {
    return "domicile"
  } else if (dignities.exaltation.includes(sign)) {
    return "exaltation"
  } else if (dignities.detriment.includes(sign)) {
    return "detriment"
  } else if (dignities.fall.includes(sign)) {
    return "fall"
  } else {
    return "peregrine"
  }
}

// Get specific degree meanings (simplified example)
export function getDegreeMeaning(sign: string, degree: number): string {
  // This would be expanded with actual degree meanings from traditional sources
  const decanate = Math.ceil(degree / 10)
  return `${sign} ${degree}° (${decanate}rd decanate)`
}

// Get the ruling planet of a sign
export function getRulingPlanet(sign: string): string {
  const rulerMap: Record<string, string> = {
    Aries: "Mars",
    Taurus: "Venus",
    Gemini: "Mercury",
    Cancer: "Moon",
    Leo: "Sun",
    Virgo: "Mercury",
    Libra: "Venus",
    Scorpio: "Mars", // Traditional ruler (or Pluto in modern)
    Sagittarius: "Jupiter",
    Capricorn: "Saturn",
    Aquarius: "Saturn", // Traditional ruler (or Uranus in modern)
    Pisces: "Jupiter", // Traditional ruler (or Neptune in modern)
  }

  return rulerMap[sign] || "Unknown"
}
