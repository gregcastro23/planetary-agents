// Unified Planetary, Alchemical, and Thermodynamic Rules System
// This file imports and re-exports all core rule classes from lib/core-rules/

export * from './core-rules/core-energy-rules';
export * from './core-rules/astrological-chart-rules';
export * from './core-rules/food-recommendation-rules';
export * from './core-rules/daily-tracking-rules';

// Import the main PlanetaryRulesSystem class
import { PlanetaryRulesSystem as CorePlanetaryRulesSystem } from './core-rules/planetary-rules-index';

// Central system object for all rules - use the main class
export const PlanetaryRulesSystem = CorePlanetaryRulesSystem;

// Individual imports for backward compatibility
import { GregsEnergyCalculator, AdvancedConstantsCalculator, PlanetaryInfluenceCalculator, EnergyStateAnalyzer } from './core-rules/core-energy-rules';
import { CriticalDegreeAnalyzer, ChartTypeAnalyzer, ModalityAnalyzer, ElementalAnalyzer, AspectAnalyzer, ComprehensiveChartAnalyzer, PlanetaryPositionAnalyzer } from './core-rules/astrological-chart-rules';
import { KalchmFoodAnalyzer, PlanetaryMealTiming, SeasonalFoodAdjustments, FOOD_PROFILES } from './core-rules/food-recommendation-rules';
import { DailyEnergyTracker, RisingSignPrecisionTracker, PatternRecognitionSystem } from './core-rules/daily-tracking-rules';

// Legacy object for backward compatibility
export const PlanetaryRulesLegacy = {
  energyCalculator: GregsEnergyCalculator,
  advancedConstants: AdvancedConstantsCalculator,
  planetaryInfluence: PlanetaryInfluenceCalculator,
  energyState: EnergyStateAnalyzer,
  criticalDegrees: CriticalDegreeAnalyzer,
  chartType: ChartTypeAnalyzer,
  modality: ModalityAnalyzer,
  elemental: ElementalAnalyzer,
  aspects: AspectAnalyzer,
  chartAnalyzer: ComprehensiveChartAnalyzer,
  planetaryPositions: PlanetaryPositionAnalyzer,
  foodAnalyzer: KalchmFoodAnalyzer,
  mealTiming: PlanetaryMealTiming,
  seasonalFood: SeasonalFoodAdjustments,
  foodProfiles: FOOD_PROFILES,
  dailyTracker: DailyEnergyTracker,
  precisionTracker: RisingSignPrecisionTracker,
  patternRecognition: PatternRecognitionSystem,
}; 