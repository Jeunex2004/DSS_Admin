import { NextRequest, NextResponse } from 'next/server';
import { validateCountries, validateWeights } from '@/lib/scoring';
import type { CountryData, ScenarioType } from '@/types/dss';

let savedAnalysis: {
  countries: CountryData[];
  weights: number[];
  scenario: ScenarioType;
  savedAt: string;
} | null = null;

export async function GET() {
  return NextResponse.json(savedAnalysis ?? { savedAt: null });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const countries: CountryData[] = Array.isArray(body.countries) ? body.countries : [];
  const weights: number[] = Array.isArray(body.weights) ? body.weights : [];
  const scenario: ScenarioType = (body.scenario as ScenarioType) ?? 'Normal';

  if (!validateWeights(weights) || !validateCountries(countries)) {
    return NextResponse.json(
      { error: 'Entradas inválidas para pesos o valores KPI. Revise los datos y reintente.' },
      { status: 400 },
    );
  }

  savedAnalysis = {
    countries,
    weights,
    scenario,
    savedAt: new Date().toISOString(),
  };

  return NextResponse.json(savedAnalysis);
}
