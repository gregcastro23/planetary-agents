// Simple test script for current planetary positions
// Run with: node test-current-positions.js

// Handle fetch in Node.js environments
const fetch = globalThis.fetch || require('node-fetch')

// Sign boundaries in the 360° zodiac
const SIGN_BOUNDARIES = {
  "Aries": 0,
  "Taurus": 30,
  "Gemini": 60,
  "Cancer": 90,
  "Leo": 120,
  "Virgo": 150,
  "Libra": 180,
  "Scorpio": 210,
  "Sagittarius": 240,
  "Capricorn": 270,
  "Aquarius": 300,
  "Pisces": 330
}

// Calculate position within sign (0-30°)
function positionWithinSign(absolutePosition, sign) {
  // Get the starting degree of the sign
  const signStart = SIGN_BOUNDARIES[sign] || 0
  
  // Calculate position within sign (0-30 degrees)
  let posInSign = absolutePosition - signStart
  
  // Handle edge cases where position might be slightly outside sign bounds
  if (posInSign < 0) posInSign += 360
  if (posInSign >= 30) posInSign = posInSign % 30
  
  // Extract degrees and minutes
  const degree = Math.floor(posInSign)
  const minute = Math.floor((posInSign - degree) * 60)
  
  return { degree, minute }
}

async function testCurrentPlanetaryPositions() {
  // Use the current date information
  const now = new Date();
  
  // Sample coordinates (New York)
  const latitude = 40.7498
  const longitude = -73.7976
  
  // Use the current date
  const requestData = {
    year: now.getFullYear(),
    month: now.getMonth(), // 0-indexed month (January=0, December=11)
    date: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
    latitude,
    longitude
  }
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  console.log(`Testing planetary positions for current date: ${monthNames[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`)
  console.log(`Current time: ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`)
  console.log(`Location: ${latitude}, ${longitude} (New York)`)
  console.log('---')

  try {
    console.log('Request data:', JSON.stringify(requestData, null, 2))
    
    // Make the API call
    const response = await fetch('https://alchm-backend.onrender.com/astrologize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })

    if (!response.ok) {
      throw new Error(`API request failed with status: ${response.status}`)
    }

    // Parse the response
    const data = await response.json()
    
    // Process the actual API response format
    if (data.astrology_info) {
      console.log('\nProcessing Astrological Data:')
      console.log('==========================')
      
      // Extract the Ascendant (Rising Sign)
      let ascendant = null
      try {
        const ascendantData = data.astrology_info.tropical?._ascendant
        if (ascendantData && ascendantData.Sign && ascendantData.ChartPosition?.Ecliptic?.DecimalDegrees) {
          const sign = ascendantData.Sign.label
          const position = ascendantData.ChartPosition.Ecliptic.DecimalDegrees
          const { degree, minute } = positionWithinSign(position, sign)
          
          ascendant = {
            sign,
            degree,
            minute,
            position
          }
        }
      } catch (e) {
        console.log('Error extracting ascendant:', e.message)
      }
      
      // Extract the MC (Midheaven)
      let midheaven = null
      try {
        const mcData = data.astrology_info.tropical?._midheaven
        if (mcData && mcData.Sign && mcData.ChartPosition?.Ecliptic?.DecimalDegrees) {
          const sign = mcData.Sign.label
          const position = mcData.ChartPosition.Ecliptic.DecimalDegrees
          const { degree, minute } = positionWithinSign(position, sign)
          
          midheaven = {
            sign,
            degree,
            minute,
            position
          }
        }
      } catch (e) {
        console.log('Error extracting midheaven:', e.message)
      }
      
      // Display Ascendant if available
      if (ascendant) {
        console.log('\nASCENDANT (Rising Sign):')
        console.log('=======================')
        const minutes = ascendant.minute.toString().padStart(2, '0')
        console.log(`${ascendant.sign} ${ascendant.degree}°${minutes}'`)
        console.log(`(Absolute position: ${ascendant.position.toFixed(2)}°)`)
      }
      
      // Display MC if available
      if (midheaven) {
        console.log('\nMIDHEAVEN (MC):')
        console.log('==============')
        const minutes = midheaven.minute.toString().padStart(2, '0')
        console.log(`${midheaven.sign} ${midheaven.degree}°${minutes}'`)
        console.log(`(Absolute position: ${midheaven.position.toFixed(2)}°)`)
      }
      
      // Extract tropical zodiac celestial bodies
      const celestialBodies = data.astrology_info.tropical?._celestialBodies || {}
      
      // Extract and display planet positions
      const planets = Object.entries(celestialBodies)
        .filter(([key]) => key !== 'all') // Skip the 'all' entry
        .map(([key, value]) => {
          if (typeof value === 'object' && value !== null) {
            const planet = key.charAt(0).toUpperCase() + key.slice(1) // Capitalize
            const sign = value.Sign?.label || 'Unknown'
            const absolutePosition = value.ChartPosition?.Ecliptic?.DecimalDegrees || 0
            
            // Calculate position within sign (0-30°)
            const { degree, minute } = positionWithinSign(absolutePosition, sign)
            
            return {
              planet,
              sign,
              degree,
              minute,
              absolutePosition,
              retrograde: value.isRetrograde || false
            }
          }
          return null
        }).filter(p => p !== null)
      
      // Sort planets in traditional order
      const planetOrder = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "North node", "Chiron"]
      planets.sort((a, b) => {
        const aIndex = planetOrder.indexOf(a.planet)
        const bIndex = planetOrder.indexOf(b.planet)
        
        if (aIndex === -1 && bIndex === -1) return 0
        if (aIndex === -1) return 1
        if (bIndex === -1) return -1
        return aIndex - bIndex
      })
      
      // Display the formatted results
      if (planets.length > 0) {
        console.log('\nCurrent Planetary Positions (Tropical Zodiac):')
        console.log('=======================================')
        console.log('Planet     | Position        | Retrograde | Absolute Position')
        console.log('-----------|----------------|-----------|------------------')
        
        planets.forEach(planet => {
          const retrograde = planet.retrograde ? '    Yes    ' : '     No    '
          
          // Format minutes with leading zero if needed
          const minutes = planet.minute.toString().padStart(2, '0')
          
          console.log(
            `${planet.planet.padEnd(10)}| ` +
            `${planet.sign} ${planet.degree}°${minutes}'`.padEnd(16) +
            `| ${retrograde} | ` +
            `${planet.absolutePosition.toFixed(2)}°`
          )
        })
        
        // Basic stats
        const retrogradeCount = planets.filter(p => p.retrograde).length
        console.log('\nSummary:')
        console.log(`Total planets: ${planets.length}`)
        console.log(`Retrograde planets: ${retrogradeCount}`)
      }
      
      // Current date information
      const birthInfo = data.astrology_info.birth_info || {}
      if (birthInfo) {
        console.log('\nDate Information:')
        console.log('================')
        console.log(`Date: ${birthInfo.year}-${birthInfo.month+1}-${birthInfo.date}`) // Adding 1 to month for display
        console.log(`Time: ${birthInfo.hour}:${birthInfo.minute.toString().padStart(2, '0')}`)
        console.log(`Location: ${birthInfo.latitude}, ${birthInfo.longitude}`)
      }
    } else {
      console.log('Unexpected API response format:', data)
    }
    
    console.log('\n✅ Test completed successfully!')
    
  } catch (error) {
    console.error('❌ Error during test:', error.message)
  }
}

// Run the test
testCurrentPlanetaryPositions() 