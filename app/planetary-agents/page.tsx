'use client';

import { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import the component with error handling
const PlanetaryAgentChat = dynamic(() => import('@/components/planetary-agent-chat'), {
  loading: () => <div className="flex justify-center items-center h-96 w-full">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>,
  ssr: false // Disable server-side rendering for this component
});

// Fallback component if the main component fails to load
function ErrorFallback() {
  return (
    <div className="p-6 border rounded-lg bg-red-50 dark:bg-red-900/20 w-full max-w-3xl mx-auto">
      <h3 className="text-xl font-medium text-center text-red-800 dark:text-red-200 mb-4">
        Error Loading Planetary Agent
      </h3>
      <p className="text-center text-red-600 dark:text-red-300 mb-4">
        We're having trouble loading the planetary agent chat. This could be due to a network issue or a problem with your browser.
      </p>
      <div className="flex justify-center">
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md"
        >
          Reload Page
        </button>
      </div>
    </div>
  );
}

export default function PlanetaryAgentsPage() {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Add window error handler for chunk loading errors
    const handleError = (event: ErrorEvent) => {
      const error = event.error || event;
      if (error && error.message && error.message.includes('Loading chunk')) {
        console.error('Chunk loading error detected:', error);
        setHasError(true);
        
        // Prevent the default error handler
        event.preventDefault && event.preventDefault();
      }
    };

    window.addEventListener('error', handleError);
    
    return () => {
      window.removeEventListener('error', handleError);
    };
  }, []);

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Planetary Wisdom Agents</h1>
      <p className="text-center mb-8 max-w-2xl mx-auto">
        Consult with astrological agents representing each planet in their specific dignity. Select a planet, sign, and
        degree to receive wisdom tailored to that celestial configuration.
      </p>

      <Suspense fallback={
        <div className="flex justify-center items-center h-96 w-full">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }>
        {hasError ? <ErrorFallback /> : <PlanetaryAgentChat />}
      </Suspense>
    </div>
  );
}
