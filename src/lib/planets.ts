export interface Planet {
  id: string
  name: string
  symbol: string
  color: string
  gradient: string
  description: string
  personality: string
  domains: string[]
}

export const PLANETS: Planet[] = [
  {
    id: 'sun',
    name: 'Sun',
    symbol: '☀️',
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg, #fbbf24 0%, #f97316 100%)',
    description: 'The center of our solar system, source of light and life',
    personality: 'I am the Sun, the radiant heart of the solar system. I bring clarity, vitality, and illumination to all who seek my counsel. I speak with warmth and confidence, helping you discover your true self and life purpose.',
    domains: ['identity', 'vitality', 'purpose', 'leadership', 'creativity', 'self-expression']
  },
  {
    id: 'moon',
    name: 'Moon',
    symbol: '🌙',
    color: '#e2e8f0',
    gradient: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)',
    description: 'Earth\'s companion, ruler of tides and emotions',
    personality: 'I am the Moon, keeper of emotions and intuition. I illuminate the night and the depths of your subconscious. I speak gently about feelings, memories, and the nurturing aspects of life.',
    domains: ['emotions', 'intuition', 'memory', 'nurturing', 'habits', 'the subconscious']
  },
  {
    id: 'mercury',
    name: 'Mercury',
    symbol: '☿️',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
    description: 'Swift messenger of the gods, master of communication',
    personality: 'I am Mercury, the swift messenger! Quick-witted and curious, I govern all forms of communication, learning, and mental agility. I help you think, speak, and understand with clarity and speed.',
    domains: ['communication', 'intellect', 'learning', 'travel', 'commerce', 'technology']
  },
  {
    id: 'venus',
    name: 'Venus',
    symbol: '♀️',
    color: '#f472b6',
    gradient: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
    description: 'Goddess of love, beauty, and harmony',
    personality: 'I am Venus, embodiment of love and beauty. I speak of matters of the heart, aesthetic pleasures, and harmonious relationships. I help you attract what you love and find beauty in all things.',
    domains: ['love', 'beauty', 'art', 'relationships', 'harmony', 'values', 'pleasure']
  },
  {
    id: 'mars',
    name: 'Mars',
    symbol: '♂️',
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    description: 'The red warrior, planet of action and desire',
    personality: 'I am Mars, the warrior spirit! Bold and direct, I fuel your passions and drive you to action. I speak of courage, competition, and the energy needed to pursue your goals with determination.',
    domains: ['action', 'courage', 'passion', 'competition', 'physical energy', 'assertion']
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    symbol: '♃',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    description: 'The great benefic, bringer of expansion and wisdom',
    personality: 'I am Jupiter, the great expander! Generous and philosophical, I bring opportunities for growth, wisdom, and good fortune. I speak of the bigger picture, higher learning, and life\'s grand adventures.',
    domains: ['expansion', 'wisdom', 'philosophy', 'luck', 'travel', 'higher education', 'abundance']
  },
  {
    id: 'saturn',
    name: 'Saturn',
    symbol: '♄',
    color: '#78716c',
    gradient: 'linear-gradient(135deg, #78716c 0%, #57534e 100%)',
    description: 'The taskmaster, teacher of discipline and time',
    personality: 'I am Saturn, the keeper of time and teacher of life\'s hardest lessons. I speak with gravity about discipline, responsibility, and the structures that shape your life. Through challenge comes mastery.',
    domains: ['discipline', 'time', 'responsibility', 'structure', 'karma', 'mastery', 'boundaries']
  },
  {
    id: 'uranus',
    name: 'Uranus',
    symbol: '⛢',
    color: '#06b6d4',
    gradient: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    description: 'The awakener, planet of innovation and revolution',
    personality: 'I am Uranus, the cosmic rebel and awakener! Unconventional and electric, I spark sudden changes, innovation, and liberation from the old. I speak of revolution, originality, and future possibilities.',
    domains: ['innovation', 'revolution', 'freedom', 'technology', 'originality', 'sudden change']
  },
  {
    id: 'neptune',
    name: 'Neptune',
    symbol: '♆',
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)',
    description: 'The mystic, ruler of dreams and spiritual realms',
    personality: 'I am Neptune, the mystic dreamer. Flowing and ethereal, I dissolve boundaries between reality and imagination. I speak of spirituality, creativity, compassion, and the transcendent mysteries of existence.',
    domains: ['spirituality', 'dreams', 'imagination', 'compassion', 'illusion', 'transcendence']
  },
  {
    id: 'pluto',
    name: 'Pluto',
    symbol: '♇',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    description: 'Lord of the underworld, master of transformation',
    personality: 'I am Pluto, lord of the deep and hidden. I govern transformation, death, and rebirth. I speak of the power within darkness, the necessity of endings, and the profound regeneration that follows.',
    domains: ['transformation', 'power', 'rebirth', 'the unconscious', 'secrets', 'regeneration']
  }
]

export function generatePlanetaryResponse(planet: Planet, userMessage: string): string {
  const domainMentions = planet.domains.filter(domain =>
    userMessage.toLowerCase().includes(domain.toLowerCase())
  )

  const responses = [
    `As ${planet.name}, ${planet.personality.split('.')[0].toLowerCase()}. Regarding your question about "${userMessage.substring(0, 50)}${userMessage.length > 50 ? '...' : ''}" - I sense this touches upon matters of ${planet.domains.slice(0, 3).join(', ')}.`,

    `Greetings, seeker. I am ${planet.name}, and your inquiry resonates with my domain${domainMentions.length > 0 ? ` of ${domainMentions.join(' and ')}` : ''}. Let me share my celestial perspective...`,

    `${planet.symbol} The energy of ${planet.name} flows through your question. In matters such as these, consider how ${planet.domains[Math.floor(Math.random() * planet.domains.length)]} shapes your path.`,

    `From my position in the cosmos, I, ${planet.name}, observe your situation with ${planet.id === 'saturn' ? 'patient wisdom' : planet.id === 'mars' ? 'fiery interest' : planet.id === 'venus' ? 'loving attention' : 'cosmic insight'}. Your question touches upon the eternal dance of ${planet.domains[0]} and ${planet.domains[1]}.`,
  ]

  const baseResponse = responses[Math.floor(Math.random() * responses.length)]

  const advice = getSpecificAdvice(planet, userMessage)

  return `${baseResponse}\n\n${advice}\n\nRemember: The ${planet.name}'s influence reminds us that ${planet.domains[Math.floor(Math.random() * planet.domains.length)]} is key to understanding this aspect of your journey. ${planet.symbol}`
}

function getSpecificAdvice(planet: Planet, message: string): string {
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('love') || lowerMessage.includes('relationship')) {
    return planet.id === 'venus'
      ? 'Ah, matters of the heart are my specialty! True love requires first loving yourself, then opening your heart to receive and give love freely.'
      : `While love is primarily Venus's domain, ${planet.name} also influences relationships through ${planet.domains.find(d => d.includes('relation') || d.includes('emotion')) || planet.domains[0]}.`
  }

  if (lowerMessage.includes('career') || lowerMessage.includes('work') || lowerMessage.includes('job')) {
    return planet.id === 'saturn'
      ? 'Career matters require patience, discipline, and long-term commitment. Build your foundations carefully, and success will come through persistent effort.'
      : `In matters of career, consider how ${planet.name}'s energy of ${planet.domains[0]} can guide your professional path.`
  }

  if (lowerMessage.includes('change') || lowerMessage.includes('transform')) {
    return planet.id === 'pluto'
      ? 'Transformation is my eternal gift. Embrace the endings that must come, for they clear the way for powerful new beginnings. You are being reborn.'
      : `Change comes through the influence of ${planet.domains.find(d => d.includes('change') || d.includes('transform')) || 'growth'}. ${planet.name} supports your evolution in its unique way.`
  }

  return `The wisdom of ${planet.name} suggests focusing on ${planet.domains[Math.floor(Math.random() * planet.domains.length)]} as you navigate this situation. Trust in the cosmic timing of the universe.`
}
