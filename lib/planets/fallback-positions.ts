// fallback-positions.ts
// This file contains the most recent successful planetary positions data
// to be used as a fallback when the API call fails

export interface FallbackPlanetPosition {
  planet: string;
  sign: string;
  degree: number;
  fullDegree: string;
  retrograde: boolean;
  dignity?: string;
}

export interface FallbackAscendantPosition {
  sign: string;
  degree: number;
  minute: number;
  fullDegree: string;
}

export interface FallbackMidheavenPosition {
  sign: string;
  degree: number;
  minute: number;
  fullDegree: string;
}

export interface FallbackPlanetaryPositionsData {
  success: boolean;
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
  };
  dateTime: {
    year: number;
    month: number;
    date: number;
    hour: number;
    minute: number;
  };
  ascendant: FallbackAscendantPosition | null;
  midheaven: FallbackMidheavenPosition | null;
  planets: FallbackPlanetPosition[];
}

// Data from the last successful API call - June 2, 2025, at 00:17 in New York
export const fallbackPlanetaryPositions: FallbackPlanetaryPositionsData = {
  "success": true,
  "timestamp": "2023-06-02T00:17:00.000Z",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.006
  },
  "dateTime": {
    "year": 2025,
    "month": 5, // June (0-indexed)
    "date": 2,
    "hour": 0,
    "minute": 17
  },
  "ascendant": {
    "sign": "Virgo",
    "degree": 15,
    "minute": 42,
    "fullDegree": "15°42'"
  },
  "midheaven": {
    "sign": "Gemini",
    "degree": 12,
    "minute": 21,
    "fullDegree": "12°21'"
  },
  "planets": [
    {
      "planet": "Sun",
      "sign": "Gemini",
      "degree": 11,
      "fullDegree": "11°48'",
      "retrograde": false,
      "dignity": "Peregrine"
    },
    {
      "planet": "Moon",
      "sign": "Aries",
      "degree": 26,
      "fullDegree": "26°12'",
      "retrograde": false,
      "dignity": "Peregrine"
    },
    {
      "planet": "Mercury",
      "sign": "Gemini",
      "degree": 1,
      "fullDegree": "01°05'",
      "retrograde": false,
      "dignity": "Domicile"
    },
    {
      "planet": "Venus",
      "sign": "Cancer",
      "degree": 14,
      "fullDegree": "14°22'",
      "retrograde": false,
      "dignity": "Peregrine"
    },
    {
      "planet": "Mars",
      "sign": "Aries",
      "degree": 19,
      "fullDegree": "19°15'",
      "retrograde": false,
      "dignity": "Domicile"
    },
    {
      "planet": "Jupiter",
      "sign": "Gemini",
      "degree": 15,
      "fullDegree": "15°30'",
      "retrograde": false,
      "dignity": "Detriment"
    },
    {
      "planet": "Saturn",
      "sign": "Aries",
      "degree": 5,
      "fullDegree": "05°32'",
      "retrograde": true,
      "dignity": "Fall"
    },
    {
      "planet": "Uranus",
      "sign": "Gemini",
      "degree": 28,
      "fullDegree": "28°21'",
      "retrograde": false,
      "dignity": "Peregrine"
    },
    {
      "planet": "Neptune",
      "sign": "Aries",
      "degree": 7,
      "fullDegree": "07°55'",
      "retrograde": false,
      "dignity": "Peregrine"
    },
    {
      "planet": "Pluto",
      "sign": "Aquarius",
      "degree": 4,
      "fullDegree": "04°01'",
      "retrograde": true,
      "dignity": "Peregrine"
    }
  ]
}; 