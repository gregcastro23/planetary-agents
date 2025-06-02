import { fetchPlanetaryPositions, getCurrentDateTimeLocation, extractPlanetaryPositions, parsePlanetaryPosition, extractAscendant } from "@/lib/astrologize-api";

// Define the structure of alchemical data
interface AlchemyData {
  'Alchemy Effects': {
    'Total Spirit': number;
    'Total Essence': number;
    'Total Matter': number;
    'Total Substance': number;
    'Total Day Essence': number;
    'Total Night Essence': number;
  };
  'Dominant Element': string;
  'Heat': number;
  'Entropy': number;
  'Reactivity': number;
  'Energy': number;
  'Sun Sign': string;
  'Chart Ruler': string;
}

interface PlanetaryData {
  [key: string]: {
    sign: string;
    degree: number;
    longitude: number;
    retrograde?: boolean;
  };
}

// Generate alchemical data based on current planetary positions
export async function generateAlchmForCurrentMoment(): Promise<AlchemyData> {
  try {
    console.log("Generating alchemical data for current moment");
    
    // Get current planetary positions using the Astrologize API
    const params = getCurrentDateTimeLocation();
    
    // Fetch planetary data from the Astrologize API
    const astroData = await fetchPlanetaryPositions(params);
    
    // Extract the planetary positions
    const planetaryPositions = extractPlanetaryPositions(astroData);
    
    // Extract the Ascendant
    const ascendant = extractAscendant(astroData);
    
    // Convert to a format our alchemizer can use
    const planetaryData: PlanetaryData = {};
    
    for (const planetPosition of planetaryPositions) {
      const planet = planetPosition.planet.toLowerCase();
      const position = planetPosition.position || 0;
      
      planetaryData[planet] = {
        sign: planetPosition.sign,
        degree: planetPosition.degree,
        longitude: position,
        retrograde: planetPosition.retrograde
      };
    }
    
    // Add ascendant to planetaryData
    if (ascendant) {
      planetaryData.ascendant = {
        sign: ascendant.sign,
        degree: ascendant.degree,
        longitude: ascendant.position
      };
    }
    
    // Calculate alchemical quantities based on planetary positions
    
    // Calculate Spirit (primarily influenced by Sun and Mars)
    const sunLongitude = planetaryData.sun?.longitude || 0;
    const marsLongitude = planetaryData.mars?.longitude || 0;
    const jupiterLongitude = planetaryData.jupiter?.longitude || 0;
    
    const totalSpirit = calculateSpirit(sunLongitude, marsLongitude, jupiterLongitude);
    
    // Calculate Essence (primarily influenced by Moon and Venus)
    const moonLongitude = planetaryData.moon?.longitude || 0;
    const venusLongitude = planetaryData.venus?.longitude || 0;
    const neptuneLongitude = planetaryData.neptune?.longitude || 0;
    
    const totalEssence = calculateEssence(moonLongitude, venusLongitude, neptuneLongitude);
    
    // Calculate Matter (primarily influenced by Saturn and Mars)
    const saturnLongitude = planetaryData.saturn?.longitude || 0;
    
    const totalMatter = calculateMatter(saturnLongitude, marsLongitude, moonLongitude);
    
    // Calculate Substance (primarily influenced by Mercury and Neptune)
    const mercuryLongitude = planetaryData.mercury?.longitude || 0;
    
    const totalSubstance = calculateSubstance(mercuryLongitude, neptuneLongitude, saturnLongitude);
    
    // Calculate Day/Night Essence
    const ascendantLongitude = planetaryData.ascendant?.longitude || 0;
    const isSunAboveHorizon = isAboveHorizon(sunLongitude, ascendantLongitude);
    
    const totalDayEssence = isSunAboveHorizon ? totalEssence * 1.2 : totalEssence * 0.8;
    const totalNightEssence = !isSunAboveHorizon ? totalEssence * 1.2 : totalEssence * 0.8;
    
    // Determine dominant element
    const dominantElement = calculateDominantElement(planetaryData);
    
    // Calculate additional properties
    const heat = calculateHeat(sunLongitude, marsLongitude, jupiterLongitude) / 100;
    const entropy = calculateEntropy(mercuryLongitude, uranusLongitude(planetaryData), moonLongitude) / 100;
    const reactivity = calculateReactivity(marsLongitude, mercuryLongitude, uranusLongitude(planetaryData)) / 100;
    const energy = calculateEnergy(sunLongitude, jupiterLongitude, marsLongitude) / 100;
    
    // Get sun sign
    const sunSign = getZodiacSign(sunLongitude);
    
    // Get chart ruler (simplified - normally based on ascendant sign's ruling planet)
    const chartRuler = getChartRuler(ascendantLongitude);
    
    // Construct and return the alchemical data
    return {
      'Alchemy Effects': {
        'Total Spirit': normalize(totalSpirit),
        'Total Essence': normalize(totalEssence),
        'Total Matter': normalize(totalMatter),
        'Total Substance': normalize(totalSubstance),
        'Total Day Essence': normalize(totalDayEssence),
        'Total Night Essence': normalize(totalNightEssence)
      },
      'Dominant Element': dominantElement,
      'Heat': heat,
      'Entropy': entropy,
      'Reactivity': reactivity,
      'Energy': energy,
      'Sun Sign': sunSign,
      'Chart Ruler': chartRuler
    };
    
  } catch (error) {
    console.error("Error in generateAlchmForCurrentMoment:", error);
    throw error;
  }
}

// Helper functions for calculations

function calculateSpirit(sunLongitude: number, marsLongitude: number, jupiterLongitude: number): number {
  // Spirit = Sun * 0.5 + Mars * 0.3 + Jupiter * 0.2 with harmonic modulation
  const sunComponent = Math.sin(sunLongitude * Math.PI / 180) * 0.5;
  const marsComponent = Math.sin(marsLongitude * Math.PI / 180) * 0.3;
  const jupiterComponent = Math.sin(jupiterLongitude * Math.PI / 180) * 0.2;
  
  return Math.abs((sunComponent + marsComponent + jupiterComponent) * 100) + 50;
}

function calculateEssence(moonLongitude: number, venusLongitude: number, neptuneLongitude: number): number {
  // Essence = Moon * 0.4 + Venus * 0.3 + Neptune * 0.2 with harmonic modulation
  const moonComponent = Math.cos(moonLongitude * Math.PI / 180) * 0.4;
  const venusComponent = Math.cos(venusLongitude * Math.PI / 180) * 0.3;
  const neptuneComponent = Math.cos(neptuneLongitude * Math.PI / 180) * 0.2;
  
  return Math.abs((moonComponent + venusComponent + neptuneComponent) * 100) + 50;
}

function calculateMatter(saturnLongitude: number, marsLongitude: number, moonLongitude: number): number {
  // Matter = Saturn * 0.4 + Mars * 0.3 + Moon * 0.2 with harmonic modulation
  const saturnComponent = Math.sin(saturnLongitude * Math.PI / 180) * 0.4;
  const marsComponent = Math.sin(marsLongitude * Math.PI / 180) * 0.3;
  const moonComponent = Math.sin(moonLongitude * Math.PI / 180) * 0.2;
  
  return Math.abs((saturnComponent + marsComponent + moonComponent) * 100) + 50;
}

function calculateSubstance(mercuryLongitude: number, neptuneLongitude: number, saturnLongitude: number): number {
  // Substance = Mercury * 0.4 + Neptune * 0.3 + Saturn * 0.2 with harmonic modulation
  const mercuryComponent = Math.cos(mercuryLongitude * Math.PI / 180) * 0.4;
  const neptuneComponent = Math.cos(neptuneLongitude * Math.PI / 180) * 0.3;
  const saturnComponent = Math.cos(saturnLongitude * Math.PI / 180) * 0.2;
  
  return Math.abs((mercuryComponent + neptuneComponent + saturnComponent) * 100) + 50;
}

function isAboveHorizon(sunLongitude: number, ascendant: number): boolean {
  // Calculate if the sun is above the horizon based on its position relative to the ascendant
  // This is a simplified approximation
  const relativeLongitude = (sunLongitude - ascendant + 360) % 360;
  return relativeLongitude >= 0 && relativeLongitude <= 180;
}

function calculateDominantElement(planetaryData: PlanetaryData): string {
  // Simple element calculation based on positions of planets
  const elements = ['Fire', 'Earth', 'Air', 'Water'];
  
  // Count planets in each element
  const elementCounts = {
    Fire: 0,
    Earth: 0,
    Air: 0,
    Water: 0
  };
  
  // Assign planets to elements based on their signs
  const planets = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  
  for (const planet of planets) {
    if (planetaryData[planet]?.longitude !== undefined) {
      const sign = Math.floor(planetaryData[planet].longitude / 30);
      
      // Assign to element based on sign (0, 4, 8 = Fire, 1, 5, 9 = Earth, etc.)
      if (sign % 4 === 0) elementCounts.Fire++;
      if (sign % 4 === 1) elementCounts.Earth++;
      if (sign % 4 === 2) elementCounts.Air++;
      if (sign % 4 === 3) elementCounts.Water++;
    }
  }
  
  // Find the element with the highest count
  let dominantElement = 'Fire'; // Default
  let maxCount = elementCounts.Fire;
  
  for (const element of elements) {
    if (elementCounts[element as keyof typeof elementCounts] > maxCount) {
      dominantElement = element;
      maxCount = elementCounts[element as keyof typeof elementCounts];
    }
  }
  
  return dominantElement;
}

function calculateHeat(sunLongitude: number, marsLongitude: number, jupiterLongitude: number): number {
  // Heat calculation
  const sunComponent = Math.sin(sunLongitude * Math.PI / 180) * 0.5;
  const marsComponent = Math.sin(marsLongitude * Math.PI / 180) * 0.3;
  const jupiterComponent = Math.sin(jupiterLongitude * Math.PI / 180) * 0.2;
  
  return (sunComponent + marsComponent + jupiterComponent + 1) * 50;
}

function calculateEntropy(mercuryLongitude: number, uranusLongitude: number, moonLongitude: number): number {
  // Entropy calculation
  const mercuryComponent = Math.sin(mercuryLongitude * Math.PI / 180) * 0.4;
  const uranusComponent = Math.sin(uranusLongitude * Math.PI / 180) * 0.4;
  const moonComponent = Math.sin(moonLongitude * Math.PI / 180) * 0.2;
  
  return (mercuryComponent + uranusComponent + moonComponent + 1) * 50;
}

function calculateReactivity(marsLongitude: number, mercuryLongitude: number, uranusLongitude: number): number {
  // Reactivity calculation
  const marsComponent = Math.sin(marsLongitude * Math.PI / 180) * 0.4;
  const mercuryComponent = Math.sin(mercuryLongitude * Math.PI / 180) * 0.3;
  const uranusComponent = Math.sin(uranusLongitude * Math.PI / 180) * 0.3;
  
  return (marsComponent + mercuryComponent + uranusComponent + 1) * 50;
}

function calculateEnergy(sunLongitude: number, jupiterLongitude: number, marsLongitude: number): number {
  // Energy calculation
  const sunComponent = Math.sin(sunLongitude * Math.PI / 180) * 0.4;
  const jupiterComponent = Math.sin(jupiterLongitude * Math.PI / 180) * 0.3;
  const marsComponent = Math.sin(marsLongitude * Math.PI / 180) * 0.3;
  
  return (sunComponent + jupiterComponent + marsComponent + 1) * 50;
}

function uranusLongitude(planetaryData: PlanetaryData): number {
  return planetaryData.uranus?.longitude || 0;
}

function normalize(value: number): number {
  // Normalize values to be between 0 and 10 for token display
  return Math.max(0, Math.min(10, value / 20));
}

function getZodiacSign(longitude: number): string {
  const signs = [
    "Aries", "Taurus", "Gemini", "Cancer", 
    "Leo", "Virgo", "Libra", "Scorpio", 
    "Sagittarius", "Capricorn", "Aquarius", "Pisces"
  ];
  
  const signIndex = Math.floor(longitude / 30);
  return signs[signIndex % 12];
}

function getChartRuler(ascendantLongitude: number): string {
  const rulers = [
    "Mars", "Venus", "Mercury", "Moon", 
    "Sun", "Mercury", "Venus", "Pluto", 
    "Jupiter", "Saturn", "Uranus", "Neptune"
  ];
  
  const signIndex = Math.floor(ascendantLongitude / 30);
  return rulers[signIndex % 12];
} 