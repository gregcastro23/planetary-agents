'use client'

import { useState } from 'react'
import PlanetSelector from '@/components/PlanetSelector'
import ChatInterface from '@/components/ChatInterface'
import { Planet, PLANETS } from '@/lib/planets'

export default function Home() {
  const [selectedPlanet, setSelectedPlanet] = useState<Planet | null>(null)

  return (
    <main className="container">
      <header className="header">
        <h1 className="title">
          <span className="title-icon">🌌</span>
          Planetary Agents
        </h1>
        <p className="subtitle">
          Consult with celestial AI agents representing the wisdom of the planets
        </p>
      </header>

      {!selectedPlanet ? (
        <PlanetSelector planets={PLANETS} onSelect={setSelectedPlanet} />
      ) : (
        <ChatInterface planet={selectedPlanet} onBack={() => setSelectedPlanet(null)} />
      )}

      <style jsx>{`
        .container {
          min-height: 100vh;
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          margin-bottom: 3rem;
          padding-top: 2rem;
        }

        .title {
          font-size: 3rem;
          font-weight: 700;
          background: linear-gradient(135deg, #7c3aed 0%, #fbbf24 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }

        .title-icon {
          font-size: 2.5rem;
          -webkit-text-fill-color: initial;
        }

        .subtitle {
          font-size: 1.25rem;
          color: #a0a0c0;
          max-width: 600px;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .container {
            padding: 1rem;
          }

          .title {
            font-size: 2rem;
          }

          .title-icon {
            font-size: 1.75rem;
          }

          .subtitle {
            font-size: 1rem;
          }
        }
      `}</style>
    </main>
  )
}
