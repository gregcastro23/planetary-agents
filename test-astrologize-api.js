// Test script for the astrologize API
// Run with: node test-astrologize-api.js

async function testAstrologizeAPI() {
  const testData = {
    year: 1990,
    month: 3,
    date: 20,
    hour: 16,
    minute: 20,
    latitude: 40.7498,
    longitude: -73.7976
  }

  console.log('Testing astrologize API with:', testData)
  console.log('---')

  try {
    const response = await fetch('https://alchm-backend.onrender.com/astrologize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    })

    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`)
    }

    const data = await response.json()
    
    console.log('API Response received successfully!')
    console.log('---')
    
    if (data.planets) {
      console.log('Planetary Positions:')
      data.planets.forEach(planet => {
        const retrograde = planet.retrograde ? ' (R)' : ''
        console.log(`${planet.planet}: ${planet.degree}°${planet.minute}' ${planet.sign}${retrograde}`)
      })
    }
    
    if (data.houses) {
      console.log('\nHouses:')
      console.log(`Found ${data.houses.length} houses`)
    }
    
    if (data.aspects) {
      console.log('\nAspects:')
      console.log(`Found ${data.aspects.length} aspects`)
    }
    
    console.log('\n✅ API test successful!')
    
  } catch (error) {
    console.error('❌ Error testing API:', error.message)
  }
}

// Run the test
testAstrologizeAPI() 