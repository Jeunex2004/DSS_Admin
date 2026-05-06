import { NextRequest, NextResponse } from 'next/server';
import { kpiDefinitions, mockCountries } from '@/lib/mockData';
import { createScenario, validateCountries, validateWeights } from '@/lib/scoring';
import type { CountryData, ScenarioType } from '@/types/dss';

export async function GET() {
  const result = createScenario(mockCountries, 'Normal', kpiDefinitions, kpiDefinitions.map((kpi) => kpi.weight));
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const scenario = (body.scenario as ScenarioType) ?? 'Normal';
  const weights: number[] = Array.isArray(body.weights)
    ? body.weights
    : kpiDefinitions.map((kpi) => kpi.weight);
  const countries: CountryData[] = Array.isArray(body.countries)
    ? body.countries
    : mockCountries;

  if (!validateWeights(weights) || !validateCountries(countries)) {
    return NextResponse.json(
      { error: 'Entradas inválidas para pesos o valores KPI. Revise los datos y reintente.' },
      { status: 400 },
    );
  }

  const result = createScenario(countries, scenario, kpiDefinitions, weights);
  return NextResponse.json(result);
}
