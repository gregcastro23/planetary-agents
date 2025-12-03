import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Planetary Agents',
  description: 'Chat with planetary AI agents representing celestial bodies and their unique wisdom',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
