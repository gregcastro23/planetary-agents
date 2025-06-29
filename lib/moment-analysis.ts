import { PlanetaryRulesSystem } from './planetary-rules';
import { fallbackPlanetaryPositions } from './planets/fallback-positions';
import { alchemize } from './core-rules/alchemizer';

// Helper to fetch current planetary positions from API or fallback
async function fetchCurrentPlanetaryPositions() {
  try {
    const res = await fetch('http://localhost:3000/api/planetary-positions', { cache: 'no-store' });
    if (!res.ok) throw new Error('API error');
    const data = await res.json();
    if (data.success && data.planets) return data;
    throw new Error('API returned no data');
  } catch (e) {
    // Use fallback
    return fallbackPlanetaryPositions;
  }
}

// Helper to fetch alchemical/thermodynamic values from Alchemize API or local engine
async function fetchAlchemizeData(payload: any) {
  try {
    const res = await fetch('https://alchm-backend.onrender.com/alchemize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Alchemize API error');
    return await res.json();
  } catch (e) {
    // Fallback: use local alchemizer with real current positions
    // Build a horoscope-like object for the local engine
    const { dateTime, location, planets, ascendant, midheaven } = payload;
    const birth_info = {
      year: dateTime.year,
      month: dateTime.month,
      day: dateTime.date,
      hour: dateTime.hour,
      minute: dateTime.minute,
      latitude: location.latitude,
      longitude: location.longitude,
    };
    // Build a minimal horoscope object for the local alchemizer
    const horoscope = {
      tropical: {
        Ascendant: ascendant ? { Sign: { label: ascendant.sign } } : undefined,
        CelestialBodies: {
          all: planets.map((p: any) => ({ label: p.planet, Sign: { label: p.sign } })),
        },
      },
    };
    return alchemize(birth_info, horoscope);
  }
}

// Main function to get the unified moment analysis
export async function getCurrentMomentAnalysis() {
  // 1. Fetch planetary positions
  const positionsData = await fetchCurrentPlanetaryPositions();
  const { dateTime, location, planets, ascendant, midheaven } = positionsData;

  // 2. Prepare payload for Alchemize API
  const alchemizePayload = {
    dateTime,
    location,
    planets,
    ascendant,
    midheaven,
  };

  // 3. Fetch alchemical/thermodynamic data (always using current positions)
  const alchmData = await fetchAlchemizeData(alchemizePayload);

  // 4. Run full scoring/analysis pipeline
  const analysis = PlanetaryRulesSystem.performCompleteAnalysis(
    {
      year: dateTime.year,
      month: dateTime.month,
      day: dateTime.date,
      hour: dateTime.hour,
      minute: dateTime.minute,
      latitude: location.latitude,
      longitude: location.longitude,
    },
    {
      ...alchmData,
      planets,
      ascendant,
      midheaven,
      dateTime,
      location,
    }
  );

  // 5. Return unified result
  return {
    timestamp: new Date().toISOString(),
    positions: positionsData,
    alchm: alchmData,
    analysis,
  };
} 