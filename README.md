# Planetary Agents

A Next.js application that provides astrological data and AI-powered planetary wisdom.

## Features

- Real-time planetary positions with fallback mechanism
- Astrological agents powered by Galileo AI
- Chart interpretation
- Planetary wisdom

## Setup

1. Clone the repository
2. Install dependencies:
   ```
   yarn install
   ```
3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Add your API keys:
     - `GALILEO_API_KEY`: Get from [Galileo AI](https://galileo.ai)
     - `OPENAI_API_KEY`: Get from [OpenAI Platform](https://platform.openai.com)

4. Run the development server:
   ```
   yarn dev
   ```

5. Access the application at [http://localhost:3000](http://localhost:3000)

## API Endpoints

- `/api/planetary-positions` - Get current or specific planetary positions
- `/api/planetary-agent` - Interact with the planetary agent
- `/api/planetary-agent-galileo` - Interact with Galileo-specific agent
- `/api/chart-interpreter` - Interpret astrological charts
- `/api/advanced-agent` - Advanced astrological insights

## Technology Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- ShadCN UI Components 