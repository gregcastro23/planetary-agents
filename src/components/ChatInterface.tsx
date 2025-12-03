'use client'

import { useState, useRef, useEffect } from 'react'
import { Planet, generatePlanetaryResponse } from '@/lib/planets'

interface Message {
  id: string
  role: 'user' | 'planet'
  content: string
  timestamp: Date
}

interface ChatInterfaceProps {
  planet: Planet
  onBack: () => void
}

export default function ChatInterface({ planet, onBack }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'planet',
      content: `${planet.symbol} Greetings, seeker. ${planet.personality}\n\nWhat wisdom do you seek from ${planet.name} today?`,
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate typing delay for more natural feel
    setTimeout(() => {
      const response = generatePlanetaryResponse(planet, userMessage.content)
      const planetMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'planet',
        content: response,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, planetMessage])
      setIsTyping(false)
    }, 1000 + Math.random() * 1000)
  }

  return (
    <div className="chat-container">
      <header className="chat-header">
        <button onClick={onBack} className="back-button">
          ← Back to Planets
        </button>
        <div className="planet-info">
          <span className="planet-symbol">{planet.symbol}</span>
          <div>
            <h2 className="planet-name">{planet.name}</h2>
            <p className="planet-subtitle">{planet.description}</p>
          </div>
        </div>
      </header>

      <div className="messages-container">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.role === 'user' ? 'user-message' : 'planet-message'}`}
          >
            {message.role === 'planet' && (
              <div className="message-avatar" style={{ background: planet.gradient }}>
                {planet.symbol}
              </div>
            )}
            <div className="message-content">
              <p>{message.content}</p>
              <span className="message-time">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="message planet-message">
            <div className="message-avatar" style={{ background: planet.gradient }}>
              {planet.symbol}
            </div>
            <div className="message-content typing">
              <span className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="chat-input-form">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${planet.name} for guidance...`}
          className="chat-input"
          disabled={isTyping}
        />
        <button type="submit" className="send-button" disabled={!input.trim() || isTyping}>
          Send
        </button>
      </form>

      <style jsx>{`
        .chat-container {
          display: flex;
          flex-direction: column;
          height: calc(100vh - 200px);
          min-height: 500px;
          background: var(--card-bg);
          border-radius: 16px;
          border: 1px solid var(--border);
          overflow: hidden;
        }

        .chat-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.5rem;
          background: rgba(0, 0, 0, 0.3);
          border-bottom: 1px solid var(--border);
        }

        .back-button {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--foreground);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .back-button:hover {
          background: var(--secondary);
          border-color: var(--primary);
        }

        .planet-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .planet-symbol {
          font-size: 2.5rem;
          filter: drop-shadow(0 0 10px ${planet.color});
        }

        .planet-name {
          font-size: 1.25rem;
          font-weight: 600;
          background: ${planet.gradient};
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .planet-subtitle {
          font-size: 0.85rem;
          color: #a0a0c0;
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .message {
          display: flex;
          gap: 0.75rem;
          max-width: 80%;
        }

        .user-message {
          align-self: flex-end;
          flex-direction: row-reverse;
        }

        .planet-message {
          align-self: flex-start;
        }

        .message-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .message-content {
          background: var(--secondary);
          padding: 1rem;
          border-radius: 16px;
          border-top-left-radius: 4px;
        }

        .user-message .message-content {
          background: var(--primary);
          border-radius: 16px;
          border-top-right-radius: 4px;
        }

        .message-content p {
          white-space: pre-wrap;
          line-height: 1.5;
        }

        .message-time {
          display: block;
          font-size: 0.7rem;
          color: #a0a0c0;
          margin-top: 0.5rem;
          opacity: 0.7;
        }

        .typing-indicator {
          display: flex;
          gap: 4px;
        }

        .typing-indicator span {
          width: 8px;
          height: 8px;
          background: #a0a0c0;
          border-radius: 50%;
          animation: typing 1.4s infinite;
        }

        .typing-indicator span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .typing-indicator span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes typing {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          30% {
            transform: translateY(-4px);
            opacity: 1;
          }
        }

        .chat-input-form {
          display: flex;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          background: rgba(0, 0, 0, 0.3);
          border-top: 1px solid var(--border);
        }

        .chat-input {
          flex: 1;
          background: var(--secondary);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 0.75rem 1rem;
          color: var(--foreground);
          font-size: 1rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .chat-input:focus {
          border-color: var(--primary);
        }

        .chat-input::placeholder {
          color: #6b6b8f;
        }

        .send-button {
          background: ${planet.gradient};
          color: ${planet.id === 'moon' ? '#1a1a2e' : '#fff'};
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .send-button:hover:not(:disabled) {
          transform: scale(1.05);
        }

        .send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .chat-container {
            height: calc(100vh - 150px);
          }

          .message {
            max-width: 90%;
          }

          .planet-subtitle {
            display: none;
          }
        }
      `}</style>
    </div>
  )
}
