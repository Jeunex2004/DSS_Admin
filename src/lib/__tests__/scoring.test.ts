import {
  normalizeWeights,
  buildResults,
  createScenario,
  isValidKpiValue,
  validateCountries,
  validateWeights,
} from '../scoring';
import { kpiDefinitions, mockCountries } from '../mockData';
import type { CountryData, KpiDefinition } from '../../types/dss';

describe('Scoring Logic', () => {
  describe('normalizeWeights', () => {
    it('should normalize weights to sum to 1', () => {
      const weights = [25, 25, 25, 25];
      const result = normalizeWeights(weights);
      expect(result.reduce((sum, val) => sum + val, 0)).toBeCloseTo(1);
    });

    it('should handle unequal weights', () => {
      const weights = [50, 30, 20];
      const result = normalizeWeights(weights);
      expect(result[0]).toBeCloseTo(0.5);
      expect(result[1]).toBeCloseTo(0.3);
      expect(result[2]).toBeCloseTo(0.2);
    });

    it('should return zero array if all weights are zero', () => {
      const weights = [0, 0, 0];
      const result = normalizeWeights(weights);
      expect(result).toEqual([0, 0, 0]);
    });

    it('should handle single weight', () => {
      const weights = [100];
      const result = normalizeWeights(weights);
      expect(result[0]).toBeCloseTo(1);
    });
  });

  describe('buildResults', () => {
    it('should calculate scores for all countries', () => {
      const results = buildResults(mockCountries, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results).toHaveLength(mockCountries.length);
      results.forEach((result) => {
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(1);
      });
    });

    it('should sort results by score in descending order', () => {
      const results = buildResults(mockCountries, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      for (let i = 0; i < results.length - 1; i++) {
        expect(results[i].score).toBeGreaterThanOrEqual(results[i + 1].score);
      }
    });

    it('should include alert levels', () => {
      const results = buildResults(mockCountries, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      results.forEach((result) => {
        expect(['GREEN', 'YELLOW', 'RED']).toContain(result.alertLevel);
      });
    });

    it('should include explanations', () => {
      const results = buildResults(mockCountries, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      results.forEach((result) => {
        expect(result.explanation).toBeDefined();
        expect(result.explanation.length).toBeGreaterThan(0);
      });
    });

    it('should give RED alert for high regulatory values', () => {
      const testCountries: CountryData[] = [
        {
          id: 'TEST1',
          name: 'High Regulatory',
          isoCode: 'HR1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 100 },
            { key: 'price', value: 100 },
            { key: 'tariff', value: 0 },
            { key: 'regulatory', value: 60 },
          ],
        },
      ];
      const results = buildResults(testCountries, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results[0].alertLevel).toBe('RED');
    });
  });

  describe('createScenario', () => {
    it('should create scenario with adjusted KPI values', () => {
      const scenario = createScenario(mockCountries, 'Favorable', kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(scenario.type).toBe('Favorable');
      expect(scenario.countries).toHaveLength(mockCountries.length);
    });

    it('should apply different adjustments for each scenario type', () => {
      const favorableScenario = createScenario(mockCountries, 'Favorable', kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      const desfavorableScenario = createScenario(mockCountries, 'Desfavorable', kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      const normalScenario = createScenario(mockCountries, 'Normal', kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));

      // Favorable should generally score higher than Normal, which should score higher than Desfavorable
      const favTopScore = favorableScenario.countries[0].score;
      const normalTopScore = normalScenario.countries[0].score;
      const desfavTopScore = desfavorableScenario.countries[0].score;

      // Allow for small floating point precision differences
      expect(favTopScore >= normalTopScore - 1e-10).toBe(true);
      expect(normalTopScore >= desfavTopScore - 1e-10).toBe(true);
    });
  });

  describe('Validation Functions', () => {
    describe('isValidKpiValue', () => {
      it('should accept positive finite numbers', () => {
        expect(isValidKpiValue(0)).toBe(true);
        expect(isValidKpiValue(50)).toBe(true);
        expect(isValidKpiValue(1000)).toBe(true);
      });

      it('should reject negative numbers', () => {
        expect(isValidKpiValue(-1)).toBe(false);
        expect(isValidKpiValue(-100)).toBe(false);
      });

      it('should reject non-finite numbers', () => {
        expect(isValidKpiValue(NaN)).toBe(false);
        expect(isValidKpiValue(Infinity)).toBe(false);
        expect(isValidKpiValue(-Infinity)).toBe(false);
      });
    });

    describe('validateCountries', () => {
      it('should validate valid countries', () => {
        expect(validateCountries(mockCountries)).toBe(true);
      });

      it('should reject countries with negative KPI values', () => {
        const invalidCountries: CountryData[] = [
          {
            id: 'INV',
            name: 'Invalid',
            isoCode: 'INV',
            kpis: [
              { key: 'demand', value: -50 },
              { key: 'growth', value: 10 },
              { key: 'price', value: 20 },
              { key: 'tariff', value: 10 },
              { key: 'regulatory', value: 10 },
            ],
          },
        ];
        expect(validateCountries(invalidCountries)).toBe(false);
      });

      it('should reject countries with NaN KPI values', () => {
        const invalidCountries: CountryData[] = [
          {
            id: 'INV',
            name: 'Invalid',
            isoCode: 'INV',
            kpis: [
              { key: 'demand', value: NaN },
              { key: 'growth', value: 10 },
              { key: 'price', value: 20 },
              { key: 'tariff', value: 10 },
              { key: 'regulatory', value: 10 },
            ],
          },
        ];
        expect(validateCountries(invalidCountries)).toBe(false);
      });
    });

    describe('validateWeights', () => {
      it('should validate valid weights', () => {
        expect(validateWeights([25, 25, 25, 25])).toBe(true);
        expect(validateWeights([50, 30, 20])).toBe(true);
      });

      it('should reject negative weights', () => {
        expect(validateWeights([50, -10, 60])).toBe(false);
      });

      it('should reject weights over 100', () => {
        expect(validateWeights([50, 150, -50])).toBe(false);
      });

      it('should reject if all weights sum to zero', () => {
        expect(validateWeights([0, 0, 0])).toBe(false);
      });

      it('should reject NaN weights', () => {
        expect(validateWeights([50, NaN, 50])).toBe(false);
      });

      it('should reject if weights contain Infinity', () => {
        expect(validateWeights([50, Infinity, 50])).toBe(false);
      });
    });
  });
});
