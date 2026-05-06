export type KpiKey = 'demand' | 'growth' | 'price' | 'tariff' | 'regulatory';

export type KpiDirection = 'positive' | 'negative';

export interface KpiDefinition {
  key: KpiKey;
  name: string;
  description: string;
  weight: number;
  direction: KpiDirection;
}

export interface CountryKpiValue {
  key: KpiKey;
  value: number;
}

export interface CountryData {
  id: string;
  name: string;
  isoCode: string;
  kpis: CountryKpiValue[];
}

export type ScenarioType = 'Favorable' | 'Normal' | 'Desfavorable';

export type AlertLevel = 'GREEN' | 'YELLOW' | 'RED';

export interface CountryResult extends CountryData {
  score: number;
  alertLevel: AlertLevel;
  explanation: string;
}

export interface ScenarioResult {
  type: ScenarioType;
  countries: CountryResult[];
}
