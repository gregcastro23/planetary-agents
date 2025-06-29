import { fetchPlanetaryPositions, fetchAlchemizeAnalysis, getCurrentDateTimeLocation } from './lib/astrologize-api.ts';

async function main() {
  try {
    // Get current date/time/location
    const params = getCurrentDateTimeLocation();
    // Fetch planetary positions for now
    const planetaryData = await fetchPlanetaryPositions(params);
    // Prepare payload for alchemize (you may need to adjust this based on API requirements)
    const payload = {
      ...params,
      planetary_positions: planetaryData
    };
    // Call the Alchemize API
    const alchemizeResult = await fetchAlchemizeAnalysis(payload);
    // Output the result
    console.log('Alchemize API result for the current moment:');
    console.dir(alchemizeResult, { depth: null });
  } catch (error) {
    console.error('Error running Alchemize API test:', error);
  }
}

main(); 