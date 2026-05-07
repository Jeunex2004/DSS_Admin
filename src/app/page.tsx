'use client';

import { useEffect, useState } from 'react';
import { RankingChart } from '@/components/RankingChart';
import { createScenario, scenarioTypes } from '@/lib/scoring';
import type { CountryData, CountryResult, KpiDefinition, ScenarioType } from '@/types/dss';

const defaultScenario: ScenarioType = 'Normal';

export default function Home() {
  const [kpis, setKpis] = useState<KpiDefinition[]>([]);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [results, setResults] = useState<CountryResult[]>([]);
  const [weights, setWeights] = useState<number[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<ScenarioType>(defaultScenario);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleString('es-AR'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [kpiRes, countryRes] = await Promise.all([
          fetch('/api/kpis'),
          fetch('/api/countries'),
        ]);

        if (!kpiRes.ok || !countryRes.ok) {
          throw new Error('Error al cargar datos iniciales.');
        }

        const kpiData: KpiDefinition[] = await kpiRes.json();
        const countryData: CountryData[] = await countryRes.json();
        const saved = typeof window !== 'undefined' ? window.localStorage.getItem('dssAdminCountries') : null;
        const storedCountries = saved ? (JSON.parse(saved) as CountryData[]) : null;

        setKpis(kpiData);
        setCountries(storedCountries ?? countryData);
        setWeights(kpiData.map((kpi) => kpi.weight));
      } catch (e) {
        setError('No se pudieron cargar los datos de la demo.');
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const fetchRanking = async () => {
    if (!kpis.length || !countries.length) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/ranking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ scenario: selectedScenario, weights, countries }),
      });

      if (!response.ok) {
        throw new Error('Error al calcular el ranking.');
      }

      const data: { countries: CountryResult[] } = await response.json();
      setResults(data.countries);
      setLastUpdated(new Date().toLocaleString('es-AR'));
    } catch (e) {
      setError('No se pudo generar el ranking.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!kpis.length || !countries.length) {
      return;
    }
    void fetchRanking();
  }, [selectedScenario, weights, kpis, countries]);

  const handleWeightChange = (index: number, value: number) => {
    setWeights((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const regulatoryAlerts = results.filter((country) => {
    const regulatoryKpi = country.kpis.find((kpi) => kpi.key === 'regulatory');
    return (regulatoryKpi?.value ?? 0) >= 55;
  });

  const idealMarkets = results.filter(
    (country) => country.score >= 0.7 && (country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0) < 55,
  );
  const mediumMarkets = results.filter((country) => 
    country.score >= 0.5 && country.score < 0.7 && (country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0) < 55,
  );
  const notRecommendedMarkets = results.filter(
    (country) => country.score < 0.5 || (country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0) >= 55,
  );
  const averageScore = results.length ? results.reduce((acc, country) => acc + country.score, 0) / results.length : 0;
  const averageScorePercent = averageScore * 100;
  const kpiLabelMap: Record<string, string> = {
    demand: 'Demanda',
    growth: 'Crecimiento',
    price: 'Precio',
  };

  const roundNumber = (value: number): number | string => {
    if (!Number.isFinite(value)) return 0;
    const rounded = Math.round(value * 1000) / 1000;
    return Number.isInteger(rounded) ? Math.round(rounded) : rounded.toFixed(1);
  };

  const sortedByScoreDesc = [...results].sort((a, b) => b.score - a.score);
  const favorableTopMarkets = sortedByScoreDesc.slice(0, 5);
  const normalTopMarkets = sortedByScoreDesc
    .filter((country) => {
      const points = country.score * 100;
      return points >= 50 && points < 71;
    })
    .slice(0, 5);
  const unfavorableTopMarkets = sortedByScoreDesc
    .filter((country) => country.score * 100 < 50)
    .slice(0, 5);

  // Filtrar resultados del gráfico según el escenario seleccionado
  const filteredResults = (() => {
    if (selectedScenario === 'Favorable') {
      return favorableTopMarkets;
    } else if (selectedScenario === 'Normal') {
      return normalTopMarkets;
    } else {
      // Desfavorable
      return unfavorableTopMarkets;
    }
  })();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 rounded-[32px] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/70">
          <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Bienvenido al DSS</p>
              <h1 className="mt-4 text-5xl font-semibold text-white">Misiones Exotics - Soporte de decisiones</h1>
              <p className="mt-4 text-slate-400">Analiza mercados internacionales, compara escenarios y controla el riesgo regulatorio con una interfaz oscura y centrada en la toma de decisiones.</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex rounded-full bg-slate-800 p-1">
                  {scenarioTypes.map((scenarioType) => (
                    <button
                      key={scenarioType}
                      type="button"
                      onClick={() => setSelectedScenario(scenarioType)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${selectedScenario === scenarioType ? 'bg-emerald-500 text-slate-950' : 'text-slate-200 hover:bg-slate-700'}`}
                    >
                      {scenarioType}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-3xl bg-slate-950 p-6 text-sm text-slate-400">
              <p className="font-semibold text-slate-100">Última actualización</p>
              <p className="mt-2 text-white">{lastUpdated}</p>
              <p className="mt-4 text-slate-400">Escenario actual: <span className="font-semibold text-emerald-300">{selectedScenario}</span></p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-4 xl:gap-6">
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Mercados evaluados</p>
            <p className="mt-4 text-4xl font-semibold text-white">{countries.length}</p>
            <p className="mt-2 text-sm text-slate-500">Países cargados en la evaluación.</p>
          </div>
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Mercados ideales</p>
            <p className="mt-4 text-4xl font-semibold text-white">{idealMarkets.length}</p>
            <p className="mt-2 text-sm text-slate-500">Puntaje alto y bajo riesgo regulatorio.</p>
          </div>
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Puntaje promedio</p>
            <p className="mt-4 text-4xl font-semibold text-white">{averageScorePercent.toFixed(1)}%</p>
            <p className="mt-2 text-sm text-slate-500">Promedio de puntaje del ranking actual.</p>
          </div>
          <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Advertencias</p>
            <p className="mt-4 text-4xl font-semibold text-rose-400">{regulatoryAlerts.length}</p>
            <p className="mt-2 text-sm text-slate-500">Mercados con carga regulatoria alta.</p>
          </div>
        </div>

        <div className="mt-8 rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-2xl shadow-slate-950/60">
          <RankingChart results={filteredResults} maxItems={5} />
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-1">
          <section className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/60">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Destino recomendado</p>
                <h2 className="mt-4 text-3xl font-semibold text-white">{filteredResults[0]?.name ?? 'Sin datos'}</h2>
                <span className="mt-2 inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-semibold text-emerald-300">{filteredResults[0] ? `${(filteredResults[0].score * 100).toFixed(1)}%` : 'N/A'}</span>
              </div>
              <div className="rounded-3xl bg-slate-950 p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">Estado</p>
                <p className="mt-2 text-emerald-300">{filteredResults[0] ? (filteredResults[0].score >= 0.7 ? 'Ideal' : filteredResults[0].score >= 0.55 ? 'Medio' : 'Riesgo') : '--'}</p>
              </div>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {filteredResults[0]?.kpis.slice(0, 3).map((kpi) => (
                <div key={kpi.key} className="rounded-3xl bg-slate-950 p-5 text-sm text-slate-300">
                  <p className="font-semibold text-white capitalize">{kpiLabelMap[kpi.key] ?? kpi.key.replace('-', ' ')}</p>
                  <p className="mt-3 text-2xl font-semibold text-white">{roundNumber(kpi.value)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <section className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/60">
            <h3 className="text-xl font-semibold text-white">Mercados ideales ({idealMarkets.length})</h3>
            <p className="mt-3 text-sm text-slate-400">Puntajes superiores a 70% con bajo riesgo regulatorio.</p>
            <div className="mt-6 space-y-3">
              {idealMarkets.length ? (
                idealMarkets.map((country) => (
                  <div key={country.id} className="rounded-3xl bg-slate-950 p-4 text-sm text-slate-300">
                    <div className="flex items-center justify-between gap-4">
                      <span>{country.name}</span>
                      <span className="font-semibold text-emerald-300">{(country.score * 100).toFixed(1)}%</span>
                    </div>
                    <p className="mt-2 text-slate-500">Regulatorio: {roundNumber(country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0)}%</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">Sin mercados en esta categoría.</p>
              )}
            </div>
          </section>

          <section className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/60">
            <h3 className="text-xl font-semibold text-white">Riesgo medio ({mediumMarkets.length})</h3>
            <p className="mt-3 text-sm text-slate-400">Puntajes entre 50-70% y condiciones aceptables.</p>
            <div className="mt-6 space-y-3">
              {mediumMarkets.length ? (
                mediumMarkets.map((country) => (
                  <div key={country.id} className="rounded-3xl bg-slate-950 p-4 text-sm text-slate-300">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-white">{country.name}</p>
                      <span className="rounded-full bg-amber-500/15 px-3 py-1 text-sm font-semibold text-amber-300">{(country.score * 100).toFixed(1)}%</span>
                    </div>
                    <p className="mt-2 text-slate-500">Regulatorio: {roundNumber(country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0)}%</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">Sin mercados en esta categoría.</p>
              )}
            </div>
          </section>

          <section className="rounded-[32px] border border-slate-800 bg-slate-900 p-8 shadow-2xl shadow-slate-950/60">
            <h3 className="text-xl font-semibold text-white">No conveniente ({notRecommendedMarkets.length})</h3>
            <p className="mt-3 text-sm text-slate-400">Puntaje bajo o carga regulatoria alta.</p>
            <div className="mt-6 space-y-3">
              {notRecommendedMarkets.length ? (
                notRecommendedMarkets.map((country) => (
                  <div key={country.id} className="rounded-3xl bg-slate-950 p-4 text-sm text-slate-300">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-white">{country.name}</p>
                      <span className="rounded-full bg-rose-500/15 px-3 py-1 text-sm font-semibold text-rose-300">{(country.score * 100).toFixed(1)}%</span>
                    </div>
                    <p className="mt-1 text-slate-500">Regulatorio: {roundNumber(country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0)}%</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">Sin mercados en esta categoría.</p>
              )}
            </div>
          </section>
        </div>

        {loading && (
          <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-900 p-6 text-slate-300">Cargando datos de la demo...</div>
        )}

        {error && (
          <div className="mt-6 rounded-3xl border border-rose-600 bg-rose-950/25 p-6 text-rose-200">{error}</div>
        )}
      </div>
    </main>
  );
}
