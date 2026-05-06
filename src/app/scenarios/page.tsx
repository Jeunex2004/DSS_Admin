'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { RankingChart } from '@/components/RankingChart';
import { createScenario, scenarioTypes } from '@/lib/scoring';
import type { CountryData, KpiDefinition, ScenarioResult } from '@/types/dss';

export default function ScenariosPage() {
  const [kpis, setKpis] = useState<KpiDefinition[]>([]);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [scenarios, setScenarios] = useState<ScenarioResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [kpiRes, countryRes] = await Promise.all([fetch('/api/kpis'), fetch('/api/countries')]);

        if (!kpiRes.ok || !countryRes.ok) {
          throw new Error('Error al cargar datos iniciales');
        }

        const kpiData: KpiDefinition[] = await kpiRes.json();
        const countryData: CountryData[] = await countryRes.json();
        const saved = typeof window !== 'undefined' ? window.localStorage.getItem('dssAdminCountries') : null;
        const storedCountries = saved ? (JSON.parse(saved) as CountryData[]) : null;
        const weights = kpiData.map((kpi) => kpi.weight);

        setKpis(kpiData);
        setCountries(storedCountries ?? countryData);
        setScenarios(scenarioTypes.map((scenarioType) => createScenario(storedCountries ?? countryData, scenarioType, kpiData, weights)));
      } catch (err) {
        setError('No se pudieron cargar los datos de escenarios.');
      } finally {
        setLoading(false);
      }
    };

    void fetchInitialData();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 rounded-[32px] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/70">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Comparativa de escenarios</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Escenarios Favorable / Normal / Desfavorable</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
                Visualiza cómo cambia el ranking de mercados bajo tres escenarios estratégicos. Esto ayuda a comparar resultados y elegir la mejor ruta de exportación.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/" className="inline-flex rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-700">
                Volver al Dashboard
              </Link>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 text-slate-300">Cargando escenarios...</div>
        ) : error ? (
          <div className="rounded-[32px] border border-rose-700 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-3">
            {scenarios.map((scenario) => (
              <section key={scenario.type} className="space-y-5 rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-white">{scenario.type}</h2>
                    <p className="mt-2 text-sm text-slate-400">
                      {scenario.type === 'Favorable'
                        ? 'Top 5 mercados más favorables del ranking.'
                        : scenario.type === 'Normal'
                        ? 'Mercados con condiciones promedio.'
                        : 'Top 5 mercados más desfavorables del ranking.'}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${scenario.type === 'Favorable' ? 'bg-emerald-500/15 text-emerald-300' : scenario.type === 'Desfavorable' ? 'bg-rose-500/15 text-rose-300' : 'bg-amber-500/15 text-amber-300'}`}>
                    {scenario.type}
                  </span>
                </div>
                <RankingChart results={scenario.countries} />
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
