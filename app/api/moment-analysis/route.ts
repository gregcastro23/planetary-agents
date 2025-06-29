import { NextResponse } from 'next/server';
import { getCurrentMomentAnalysis } from '@/lib/moment-analysis';

export async function GET() {
  try {
    const result = await getCurrentMomentAnalysis();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
} 