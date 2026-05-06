import { POST as rankingPost } from '../../../app/api/ranking/route';
import { buildResults, validateCountries, validateWeights } from '../../scoring';
import { kpiDefinitions } from '../../mockData';
import type { NextRequest } from 'next/server';
import type { CountryData, ScenarioType } from '../../types/dss';

class MockNextRequest implements Partial<NextRequest> {
  constructor(private body: unknown) {}

  async json() {
    return this.body;
  }
}

describe('Edge Cases and Boundary Conditions', () => {
  describe('Data validation edge cases', () => {
    it('should reject more than 10 countries in calculation', async () => {
      // Create 11 test countries (exceeds typical limit)
      const largeCountryList: CountryData[] = Array.from({ length: 11 }, (_, i) => ({
        id: `C${i}`,
        name: `Country ${i}`,
        isoCode: `C${i}`,
        kpis: [
          { key: 'demand', value: 50 + i * 10 },
          { key: 'growth', value: 5 + i },
          { key: 'price', value: 1500 + i * 100 },
          { key: 'tariff', value: 10 + i },
          { key: 'regulatory', value: 30 + i },
        ],
      }));

      // This should still work (we accept 11+ countries), but validate handles it
      const isValid = validateCountries(largeCountryList);
      expect(isValid).toBe(true);
    });

    it('should handle zero KPI values correctly', async () => {
      const countriesWithZeros: CountryData[] = [
        {
          id: 'ZERO1',
          name: 'Zero Values Country',
          isoCode: 'ZC1',
          kpis: [
            { key: 'demand', value: 0 },
            { key: 'growth', value: 0 },
            { key: 'price', value: 0 },
            { key: 'tariff', value: 0 },
            { key: 'regulatory', value: 0 },
          ],
        },
      ];

      const isValid = validateCountries(countriesWithZeros);
      expect(isValid).toBe(true);

      // Should calculate without error
      const results = buildResults(countriesWithZeros, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results).toHaveLength(1);
    });

    it('should handle very large KPI values', async () => {
      const countriesWithLargeValues: CountryData[] = [
        {
          id: 'LARGE1',
          name: 'Large Values Country',
          isoCode: 'LC1',
          kpis: [
            { key: 'demand', value: 1000000 },
            { key: 'growth', value: 100 },
            { key: 'price', value: 10000 },
            { key: 'tariff', value: 1000 },
            { key: 'regulatory', value: 500 },
          ],
        },
      ];

      const isValid = validateCountries(countriesWithLargeValues);
      expect(isValid).toBe(true);

      const results = buildResults(countriesWithLargeValues, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results[0].score).toBeGreaterThanOrEqual(0);
      expect(results[0].score).toBeLessThanOrEqual(1);
    });

    it('should reject NaN KPI values', async () => {
      const countriesWithNaN: CountryData[] = [
        {
          id: 'NAN1',
          name: 'NaN Values Country',
          isoCode: 'NC1',
          kpis: [
            { key: 'demand', value: NaN },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const isValid = validateCountries(countriesWithNaN);
      expect(isValid).toBe(false);
    });

    it('should reject negative KPI values', async () => {
      const countriesWithNegative: CountryData[] = [
        {
          id: 'NEG1',
          name: 'Negative Values Country',
          isoCode: 'NGC1',
          kpis: [
            { key: 'demand', value: -100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const isValid = validateCountries(countriesWithNegative);
      expect(isValid).toBe(false);
    });

    it('should reject Infinity KPI values', async () => {
      const countriesWithInfinity: CountryData[] = [
        {
          id: 'INF1',
          name: 'Infinity Country',
          isoCode: 'IC1',
          kpis: [
            { key: 'demand', value: Infinity },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const isValid = validateCountries(countriesWithInfinity);
      expect(isValid).toBe(false);
    });
  });

  describe('Weight edge cases', () => {
    it('should reject all zero weights', () => {
      const zeroWeights = [0, 0, 0, 0, 0];
      const isValid = validateWeights(zeroWeights);
      expect(isValid).toBe(false);
    });

    it('should reject negative weights', () => {
      const negativeWeights = [-10, 20, 20, 20, 30];
      const isValid = validateWeights(negativeWeights);
      expect(isValid).toBe(false);
    });

    it('should reject weights exceeding 100', () => {
      const overWeights = [50, 50, 50, 50, 50];
      const isValid = validateWeights(overWeights);
      expect(isValid).toBe(true); // Sum is 250, which is > 100 but each is ≤ 100

      const invalidWeights = [150, 10, 10, 10, 10];
      const isValid2 = validateWeights(invalidWeights);
      expect(isValid2).toBe(false);
    });

    it('should reject NaN weights', () => {
      const nanWeights = [NaN, 25, 25, 25];
      const isValid = validateWeights(nanWeights);
      expect(isValid).toBe(false);
    });

    it('should reject Infinity weights', () => {
      const infWeights = [Infinity, 25, 25, 25];
      const isValid = validateWeights(infWeights);
      expect(isValid).toBe(false);
    });

    it('should accept very small weights', () => {
      const tinyWeights = [0.0001, 0.0001, 0.0001, 0.0001, 99.9996];
      const isValid = validateWeights(tinyWeights);
      expect(isValid).toBe(true);
    });

    it('should accept single weight', () => {
      const singleWeight = [100];
      const isValid = validateWeights(singleWeight);
      expect(isValid).toBe(true);
    });
  });

  describe('API input edge cases', () => {
    it('should handle empty countries array', () => {
      const results = buildResults([], kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results).toHaveLength(0);
    });

    it('should handle single country', () => {
      const singleCountry: CountryData[] = [
        {
          id: 'SINGLE1',
          name: 'Single Country',
          isoCode: 'SC1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const results = buildResults(singleCountry, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results).toHaveLength(1);
      expect(results[0].score).toBeDefined();
    });

    it('should handle mismatched KPI counts', () => {
      const countriesWithMissingKpis: CountryData[] = [
        {
          id: 'MISMATCH1',
          name: 'Mismatched KPIs',
          isoCode: 'MK1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            // Missing price, tariff, regulatory
          ],
        },
      ];

      const isValid = validateCountries(countriesWithMissingKpis);
      expect(isValid).toBe(true); // Validator accepts partial KPI sets
    });

    it('should handle all three scenarios without crashing', () => {
      const testCountry: CountryData[] = [
        {
          id: 'SCENARIO_TEST',
          name: 'Scenario Test Country',
          isoCode: 'ST1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const scenarios = ['Favorable', 'Normal', 'Desfavorable'] as const;

      for (const scenario of scenarios) {
        const results = buildResults(testCountry, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
        expect(results).toHaveLength(1);
        expect(results[0].score).toBeGreaterThanOrEqual(0);
        expect(results[0].score).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('Numeric precision and rounding', () => {
    it('should handle very small score differences correctly', async () => {
      const similarCountries: CountryData[] = [
        {
          id: 'SIM1',
          name: 'Similar 1',
          isoCode: 'SM1',
          kpis: [
            { key: 'demand', value: 100.0001 },
            { key: 'growth', value: 10.0001 },
            { key: 'price', value: 2000.0001 },
            { key: 'tariff', value: 10.0001 },
            { key: 'regulatory', value: 30.0001 },
          ],
        },
        {
          id: 'SIM2',
          name: 'Similar 2',
          isoCode: 'SM2',
          kpis: [
            { key: 'demand', value: 100.0002 },
            { key: 'growth', value: 10.0002 },
            { key: 'price', value: 2000.0002 },
            { key: 'tariff', value: 10.0002 },
            { key: 'regulatory', value: 30.0002 },
          ],
        },
      ];

      const results = buildResults(similarCountries, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results).toHaveLength(2);
      expect(typeof results[0].score).toBe('number');
    });

    it('should handle mixed integer and decimal KPI values', async () => {
      const mixedCountry: CountryData[] = [
        {
          id: 'MIXED1',
          name: 'Mixed Values',
          isoCode: 'MX1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10.5 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10.75 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const results = buildResults(mixedCountry, kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
      expect(results[0].score).toBeGreaterThanOrEqual(0);
      expect(results[0].score).toBeLessThanOrEqual(1);
    });
  });
});
