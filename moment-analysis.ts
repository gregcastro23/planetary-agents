import { getCurrentMomentAnalysis } from './lib/moment-analysis';

(async () => {
  try {
    const result = await getCurrentMomentAnalysis();
    console.log('Unified Chart of the Moment Analysis:');
    console.dir(result, { depth: null, colors: true });
    process.exit(0);
  } catch (err) {
    console.error('Error running moment analysis:', err);
    process.exit(1);
  }
})(); 