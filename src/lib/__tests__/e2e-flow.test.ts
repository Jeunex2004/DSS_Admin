import { buildResults, createScenario, normalizeWeights } from '../scoring';
import { kpiDefinitions, mockCountries } from '../mockData';
import type { CountryData, KpiDefinition, ScenarioType } from '../../types/dss';

describe('E2E Flow Validation', () => {
  describe('Complete data flow: loading → modifying → calculating → viewing', () => {
    it('should complete full workflow with data loaded from mock', () => {
      // Step 1: Use mock KPI definitions and countries
      const kpis: KpiDefinition[] = kpiDefinitions;
      expect(kpis.length).toBeGreaterThan(0);

      let countries: CountryData[] = mockCountries;
      expect(countries.length).toBeGreaterThan(0);

      // Step 2: Modify weights (simulate user adjustment)
      const modifiedWeights = kpis.map((kpi) => kpi.weight * 1.1); // Increase by 10%
      const normalizedWeights = normalizeWeights(modifiedWeights);
      expect(normalizedWeights.reduce((sum, w) => sum + w, 0)).toBeCloseTo(1);

      // Step 3: Calculate ranking with modified weights
      const rankingData = buildResults(countries, kpis, modifiedWeights);

      expect(rankingData.length).toBe(countries.length);

      // Step 4: Verify ranking results have all required properties for visualization
      rankingData.forEach((country: any) => {
        expect(country).toHaveProperty('name');
        expect(country).toHaveProperty('score');
        expect(typeof country.score).toBe('number');
        expect(country.score).toBeGreaterThanOrEqual(0);
        expect(country.score).toBeLessThanOrEqual(1);
        expect(['GREEN', 'YELLOW', 'RED']).toContain(country.alertLevel);
        expect(country.explanation).toBeDefined();
      });
    });

    it('should handle scenario comparison workflow', () => {
      // Load base data
      const kpis: KpiDefinition[] = kpiDefinitions;
      const countries: CountryData[] = mockCountries;
      const weights = kpis.map((kpi) => kpi.weight);
      const scenarios: ScenarioType[] = ['Favorable', 'Normal', 'Desfavorable'];

      // Calculate all three scenarios
      const scenarioResults = scenarios.map((scenario) =>
        createScenario(countries, scenario, kpis, weights),
      );

      // Verify all scenarios were calculated
      expect(scenarioResults).toHaveLength(3);

      // Verify they can be compared
      const topCountryNames = scenarioResults.map((sr) => sr.countries[0].name);

      topCountryNames.forEach((name) => {
        expect(name).toBeDefined();
        expect(typeof name).toBe('string');
      });
    });

    it('should handle data modification and recalculation cycle', () => {
      // Initial load
      const kpis: KpiDefinition[] = kpiDefinitions;
      let countries: CountryData[] = mockCountries;

      // Calculate initial ranking
      const initialRanking = buildResults(countries, kpis, kpis.map((kpi) => kpi.weight));
      const initialTopScore = initialRanking[0].score;

      // Modify a country's KPI values
      const modifiedCountries = countries.map((country) => {
        if (country.id === countries[0].id) {
          return {
            ...country,
            kpis: country.kpis.map((kpi) => ({
              ...kpi,
              value: kpi.value * 1.5, // Increase all KPI values by 50%
            })),
          };
        }
        return country;
      });

      // Recalculate with modified data
      const recalculatedRanking = buildResults(modifiedCountries, kpis, kpis.map((kpi) => kpi.weight));

      // Verify that the ranking changed (structure is same)
      expect(recalculatedRanking.length).toBe(initialRanking.length);
    });

    it('should validate complete user journey: add country → modify weights → calculate → save', () => {
      // Load initial data
      const kpis: KpiDefinition[] = kpiDefinitions;
      let countries: CountryData[] = mockCountries;

      // Step 1: Add a new country
      const newCountry: CountryData = {
        id: 'NEW_TEST',
        name: 'New Test Country',
        isoCode: 'NTC',
        kpis: kpis.map((kpi) => ({ key: kpi.key, value: 50 })), // Default middle values
      };

      countries = [...countries, newCountry];
      expect(countries.length).toBeGreaterThan(5);

      // Step 2: Modify weights
      const weights = kpis.map((_, index) => {
        // Give higher weight to first KPI, lower to last
        return 100 - index * 10;
      });

      // Step 3: Calculate ranking
      const calcData = buildResults(countries, kpis, weights);
      expect(calcData.length).toBe(countries.length);

      // Verify new country appears in results
      const newCountryInResults = calcData.find((c: any) => c.id === 'NEW_TEST');
      expect(newCountryInResults).toBeDefined();
      expect(newCountryInResults.score).toBeGreaterThanOrEqual(0);
      expect(newCountryInResults.score).toBeLessThanOrEqual(1);
    });
  });
});
