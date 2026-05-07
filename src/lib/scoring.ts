import type {
  AlertLevel,
  CountryData,
  CountryKpiValue,
  CountryResult,
  KpiDefinition,
  ScenarioResult,
  ScenarioType,
} from '@/types/dss';

const alertByScore = (score: number, regulatoryValue: number): AlertLevel => {
  if (regulatoryValue >= 55) {
    return 'RED';
  }
  if (score >= 0.7) {
    return 'GREEN';
  }
  if (score >= 0.5) {
    return 'YELLOW';
  }
  return 'RED';
};

const normalizeValues = (values: number[]) => {
  const max = Math.max(...values);
  const min = Math.min(...values);
  if (max === min) {
    return values.map(() => 1);
  }
  return values.map((value) => (value - min) / (max - min));
};

export const isValidKpiValue = (value: number) => Number.isFinite(value) && value >= 0;

export const validateCountries = (countries: CountryData[]) =>
  countries.every((country) => country.kpis.every((kpi) => isValidKpiValue(kpi.value)));

export const validateWeights = (weights: number[]) =>
  weights.every((value) => Number.isFinite(value) && value >= 0 && value <= 100) &&
  weights.reduce((sum, value) => sum + value, 0) > 0;

const getKpiValue = (country: CountryData, key: string): number => {
  return country.kpis.find((item) => item.key === key)?.value ?? 0;
};

export const normalizeWeights = (weights: number[]) => {
  const total = weights.reduce((sum, value) => sum + value, 0);
  if (total <= 0) {
    return weights.map(() => 0);
  }
  return weights.map((value) => value / total);
};

export const buildResults = (
  countries: CountryData[],
  kpis: KpiDefinition[],
  weights: number[],
): CountryResult[] => {
  const normalizedWeights = normalizeWeights(weights);
  const context = kpis.reduce((acc, kpi, index) => {
    const values = countries.map((country) => getKpiValue(country, kpi.key));
    const normalized = normalizeValues(values);
    acc[kpi.key] = {
      normalized,
      weight: normalizedWeights[index],
      direction: kpi.direction,
    };
    return acc;
  }, {} as Record<string, { normalized: number[]; weight: number; direction: string }>);

  return countries
    .map((country, countryIndex) => {
      const score = kpis.reduce((sum, kpi, kpiIndex) => {
        const rawValue = getKpiValue(country, kpi.key);
        const normalizedValue = context[kpi.key].normalized[countryIndex];
        const adjusted =
          kpi.direction === 'positive' ? normalizedValue : 1 - normalizedValue;
        return sum + adjusted * context[kpi.key].weight;
      }, 0);

      const regulatoryValue = getKpiValue(country, 'regulatory');
      const alertLevel = alertByScore(score, regulatoryValue);
      const explanation =
        alertLevel === 'RED'
          ? regulatoryValue >= 55
            ? 'Carga regulatoria alta; riesgo significativo.'
            : 'Puntaje general bajo; considere mercados más estables.'
          : alertLevel === 'YELLOW'
          ? 'Mercado viable con riesgo moderado; monitorizar variables.'
          : 'Mercado recomendable con condiciones favorables.';

      return {
        ...country,
        score,
        alertLevel,
        explanation,
      };
    })
    .sort((a, b) => b.score - a.score);
};

export const createScenario = (
  baseCountries: CountryData[],
  scenarioType: ScenarioType,
  kpis: KpiDefinition[],
  weights: number[],
): ScenarioResult => {
  // Apply scenario adjustments to KPI values and return results for all countries
  const adjustedCountries = baseCountries.map((country) => {
    // Clone KPIs and apply multipliers depending on scenario
    const adjustedKpis = country.kpis.map((kpi) => {
      // Small, deterministic adjustments per scenario type
      // Note: regulatory and tariff remain constant across scenarios
      let multiplier = 1;
      if (scenarioType === 'Favorable') {
        multiplier = kpi.key === 'tariff' || kpi.key === 'regulatory' ? 1 : 1.1;
      } else if (scenarioType === 'Desfavorable') {
        multiplier = kpi.key === 'tariff' || kpi.key === 'regulatory' ? 1 : 0.9;
      } else {
        multiplier = 1;
      }
      return { ...kpi, value: kpi.value * multiplier } as CountryKpiValue;
    });

    return { ...country, kpis: adjustedKpis } as CountryData;
  });

  const allResults = buildResults(adjustedCountries, kpis, weights);

  return {
    type: scenarioType,
    countries: allResults,
  };
};

export const scenarioTypes: ScenarioType[] = ['Favorable', 'Normal', 'Desfavorable'];
