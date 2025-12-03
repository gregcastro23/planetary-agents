'use client'

import { Planet } from '@/lib/planets'

interface PlanetSelectorProps {
  planets: Planet[]
  onSelect: (planet: Planet) => void
}

export default function PlanetSelector({ planets, onSelect }: PlanetSelectorProps) {
  return (
    <div className="planet-selector">
      <h2 className="section-title">Choose Your Celestial Guide</h2>
      <p className="section-description">
        Each planetary agent holds unique wisdom and perspective. Select one to begin your cosmic conversation.
      </p>

      <div className="planets-grid">
        {planets.map((planet) => (
          <button
            key={planet.id}
            className="planet-card"
            onClick={() => onSelect(planet)}
            style={{ '--planet-color': planet.color, '--planet-gradient': planet.gradient } as React.CSSProperties}
          >
            <div className="planet-symbol">{planet.symbol}</div>
            <h3 className="planet-name">{planet.name}</h3>
            <p className="planet-description">{planet.description}</p>
            <div className="planet-domains">
              {planet.domains.slice(0, 3).map((domain) => (
                <span key={domain} className="domain-tag">{domain}</span>
              ))}
            </div>
          </button>
        ))}
      </div>

      <style jsx>{`
        .planet-selector {
          width: 100%;
        }

        .section-title {
          text-align: center;
          font-size: 1.75rem;
          margin-bottom: 0.5rem;
          color: var(--foreground);
        }

        .section-description {
          text-align: center;
          color: #a0a0c0;
          margin-bottom: 2rem;
        }

        .planets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .planet-card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .planet-card:hover {
          transform: translateY(-4px);
          border-color: var(--planet-color);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3),
                      0 0 20px color-mix(in srgb, var(--planet-color) 30%, transparent);
        }

        .planet-symbol {
          font-size: 3rem;
          filter: drop-shadow(0 0 10px var(--planet-color));
        }

        .planet-name {
          font-size: 1.5rem;
          font-weight: 600;
          background: var(--planet-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .planet-description {
          color: #a0a0c0;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .planet-domains {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: auto;
        }

        .domain-tag {
          background: rgba(124, 58, 237, 0.2);
          color: var(--planet-color);
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          text-transform: capitalize;
        }

        @media (max-width: 768px) {
          .planets-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
