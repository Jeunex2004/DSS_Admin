'use client';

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
        {loading ? (
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 text-slate-300">Cargando escenarios...</div>
        ) : error ? (
          <div className="rounded-[32px] border border-rose-700 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : (
          <section className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
            <RankingChart results={scenarios[1]?.countries ?? scenarios[0]?.countries ?? []} title="Escenarios" />
          </section>
        )}
      </div>
    </main>
  );
}
