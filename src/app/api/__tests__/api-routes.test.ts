import { POST as rankingPost, GET as rankingGet } from '../../../app/api/ranking/route';
import { GET as kpisGet } from '../../../app/api/kpis/route';
import { GET as countriesGet } from '../../../app/api/countries/route';
import { POST as analysisPost, GET as analysisGet } from '../../../app/api/analysis/route';
import type { NextRequest } from 'next/server';
import type { CountryData, ScenarioType } from '../../types/dss';

// Mock NextRequest
class MockNextRequest implements Partial<NextRequest> {
  constructor(private body: unknown) {}

  async json() {
    return this.body;
  }
}

describe('API Routes Integration Tests', () => {
  describe('GET /api/kpis', () => {
    it('should return array of KPI definitions', async () => {
      const response = await kpisGet();
      const data = await response.json();

      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
      expect(data[0]).toHaveProperty('key');
      expect(data[0]).toHaveProperty('name');
      expect(data[0]).toHaveProperty('weight');
      expect(data[0]).toHaveProperty('direction');
    });

    it('should return KPIs with valid directions', async () => {
      const response = await kpisGet();
      const data = await response.json();

      data.forEach((kpi: any) => {
        expect(['positive', 'negative']).toContain(kpi.direction);
      });
    });

    it('should return KPIs with numeric weights', async () => {
      const response = await kpisGet();
      const data = await response.json();

      data.forEach((kpi: any) => {
        expect(typeof kpi.weight).toBe('number');
        expect(kpi.weight).toBeGreaterThan(0);
      });
    });
  });

  describe('GET /api/countries', () => {
    it('should return array of countries', async () => {
      const response = await countriesGet();
      const data = await response.json();

      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    });

    it('should return countries with required properties', async () => {
      const response = await countriesGet();
      const data = await response.json();

      data.forEach((country: any) => {
        expect(country).toHaveProperty('id');
        expect(country).toHaveProperty('name');
        expect(country).toHaveProperty('isoCode');
        expect(country).toHaveProperty('kpis');
        expect(Array.isArray(country.kpis)).toBe(true);
      });
    });

    it('should return countries with valid KPI values', async () => {
      const response = await countriesGet();
      const data = await response.json();

      data.forEach((country: any) => {
        country.kpis.forEach((kpi: any) => {
          expect(kpi).toHaveProperty('key');
          expect(kpi).toHaveProperty('value');
          expect(typeof kpi.value).toBe('number');
          expect(kpi.value).toBeGreaterThanOrEqual(0);
        });
      });
    });
  });

  describe('POST /api/ranking', () => {
    it('should calculate ranking with valid input', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TEST1',
          name: 'Test Country 1',
          isoCode: 'TC1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const request = new MockNextRequest({
        scenario: 'Normal' as ScenarioType,
        weights: [25, 20, 20, 15, 20],
        countries: mockCountries,
      }) as NextRequest;

      const response = await rankingPost(request);
      const data = await response.json();

      expect(data).toHaveProperty('type');
      expect(data).toHaveProperty('countries');
      expect(Array.isArray(data.countries)).toBe(true);
      expect(data.countries.length).toBe(1);
    });

    it('should calculate ranking for Normal scenario', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: 80 },
            { key: 'growth', value: 8 },
            { key: 'price', value: 1800 },
            { key: 'tariff', value: 12 },
            { key: 'regulatory', value: 40 },
          ],
        },
      ];

      const request = new MockNextRequest({
        scenario: 'Normal' as ScenarioType,
        weights: [25, 20, 20, 15, 20],
        countries: mockCountries,
      }) as NextRequest;

      const response = await rankingPost(request);
      const data = await response.json();

      expect(data.type).toBe('Normal');
      expect(data.countries[0]).toHaveProperty('score');
      expect(data.countries[0]).toHaveProperty('alertLevel');
      expect(data.countries[0]).toHaveProperty('explanation');
    });

    it('should reject invalid weights', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const request = new MockNextRequest({
        scenario: 'Normal' as ScenarioType,
        weights: [-10, 50, 50, 50, 50], // Invalid: negative weight
        countries: mockCountries,
      }) as NextRequest;

      const response = await rankingPost(request);
      expect(response.status).toBe(400);
    });

    it('should reject invalid KPI values', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: -50 }, // Invalid: negative
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const request = new MockNextRequest({
        scenario: 'Normal' as ScenarioType,
        weights: [25, 20, 20, 15, 20],
        countries: mockCountries,
      }) as NextRequest;

      const response = await rankingPost(request);
      expect(response.status).toBe(400);
    });

    it('should return default scenario if not provided', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const request = new MockNextRequest({
        // No scenario provided
        weights: [25, 20, 20, 15, 20],
        countries: mockCountries,
      }) as NextRequest;

      const response = await rankingPost(request);
      const data = await response.json();

      expect(data.type).toBe('Normal'); // Default
    });

    it('should handle all three scenario types', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const scenarios: ScenarioType[] = ['Favorable', 'Normal', 'Desfavorable'];

      for (const scenario of scenarios) {
        const request = new MockNextRequest({
          scenario,
          weights: [25, 20, 20, 15, 20],
          countries: mockCountries,
        }) as NextRequest;

        const response = await rankingPost(request);
        const data = await response.json();

        expect(data.type).toBe(scenario);
      }
    });
  });

  describe('POST /api/analysis', () => {
    it('should save analysis with valid data', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: 100 },
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const request = new MockNextRequest({
        scenario: 'Normal' as ScenarioType,
        weights: [25, 20, 20, 15, 20],
        countries: mockCountries,
      }) as NextRequest;

      const response = await analysisPost(request);
      const data = await response.json();

      expect(data).toHaveProperty('countries');
      expect(data).toHaveProperty('weights');
      expect(data).toHaveProperty('scenario');
      expect(data).toHaveProperty('savedAt');
    });

    it('should reject invalid analysis data', async () => {
      const mockCountries: CountryData[] = [
        {
          id: 'TC1',
          name: 'Country 1',
          isoCode: 'C1',
          kpis: [
            { key: 'demand', value: -100 }, // Invalid
            { key: 'growth', value: 10 },
            { key: 'price', value: 2000 },
            { key: 'tariff', value: 10 },
            { key: 'regulatory', value: 30 },
          ],
        },
      ];

      const request = new MockNextRequest({
        scenario: 'Normal' as ScenarioType,
        weights: [25, 20, 20, 15, 20],
        countries: mockCountries,
      }) as NextRequest;

      const response = await analysisPost(request);
      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/analysis', () => {
    it('should return saved analysis or null if empty', async () => {
      const response = await analysisGet();
      const data = await response.json();

      // Either returns saved analysis or empty object
      expect(data).toBeDefined();
    });
  });

  describe('GET /api/ranking', () => {
    it('should return a ranking with default scenario', async () => {
      const response = await rankingGet();
      const data = await response.json();

      expect(data).toHaveProperty('type');
      expect(data).toHaveProperty('countries');
      expect(data.type).toBe('Normal');
    });
  });
});
