'use client';

import { useEffect, useState } from 'react';
import type { CountryData, CountryResult, KpiDefinition, ScenarioType } from '@/types/dss';

const defaultScenario: ScenarioType = 'Normal';
const LOCAL_COUNTRIES_KEY = 'dssAdminCountries';
const LOCAL_COUNTRIES_VERSION_KEY = 'dssAdminCountriesVersion';
const CURRENT_COUNTRIES_VERSION = '2026-05-05-v2';

export default function DataEntryPage() {
  const [kpis, setKpis] = useState<KpiDefinition[]>([]);
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [weights, setWeights] = useState<number[]>([]);
  const [results, setResults] = useState<CountryResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scenario, setScenario] = useState<ScenarioType>(defaultScenario);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleString('es-AR'));
  const [countrySearch, setCountrySearch] = useState('');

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
        const saved = typeof window !== 'undefined' ? window.localStorage.getItem(LOCAL_COUNTRIES_KEY) : null;
        const savedVersion = typeof window !== 'undefined' ? window.localStorage.getItem(LOCAL_COUNTRIES_VERSION_KEY) : null;
        const storedCountries = saved ? (JSON.parse(saved) as CountryData[]) : null;
        const useStoredCountries =
          savedVersion === CURRENT_COUNTRIES_VERSION &&
          Array.isArray(storedCountries) &&
          storedCountries.length > 0;
        const initialCountries = useStoredCountries ? storedCountries : countryData;

        setKpis(kpiData);
        setCountries(initialCountries);
        setWeights(kpiData.map((kpi) => kpi.weight));

        if (typeof window !== 'undefined' && !useStoredCountries) {
          window.localStorage.setItem(LOCAL_COUNTRIES_KEY, JSON.stringify(countryData));
          window.localStorage.setItem(LOCAL_COUNTRIES_VERSION_KEY, CURRENT_COUNTRIES_VERSION);
        }
      } catch (err) {
        setError('No se pudieron cargar los datos iniciales');
      } finally {
        setLoading(false);
      }
    };

    void fetchInitialData();
  }, []);

  const isInvalidKpiValue = (value: number) => !Number.isFinite(value) || value < 0;
  const isInvalidWeight = (value: number) => !Number.isFinite(value) || value < 0 || value > 100;

  const weightSum = weights.reduce((sum, value) => sum + value, 0);
  const invalidKpiValue = countries.some((country) => country.kpis.some((kpi) => isInvalidKpiValue(kpi.value)));
  const invalidWeight = weights.some((value) => isInvalidWeight(value));
  const weightWarning = weightSum !== 100 ? 'La suma de pesos no es 100%; se normalizará automáticamente para el cálculo.' : null;
  const validationMessages = [
    invalidWeight && 'Los pesos deben ser números entre 0 y 100.',
    weightSum <= 0 && 'La suma de pesos debe ser mayor que 0.',
    invalidKpiValue && 'Todos los valores KPI deben ser números entre 0 y 100.',
  ].filter(Boolean) as string[];
  const hasValidationError = validationMessages.length > 0;
  const canRecalculate = !hasValidationError;
  const normalizedCountrySearch = countrySearch.trim().toLowerCase();
  const filteredCountries = normalizedCountrySearch
    ? countries.filter(
        (country) =>
          country.name.toLowerCase().includes(normalizedCountrySearch) ||
          country.isoCode.toLowerCase().includes(normalizedCountrySearch),
      )
    : countries;

  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const recalculateRanking = async () => {
    if (!kpis.length || !countries.length || !canRecalculate) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/ranking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, weights, countries }),
      });

      if (!response.ok) {
        throw new Error('No se pudo calcular el ranking');
      }

      const data: { countries: CountryResult[] } = await response.json();
      setResults(data.countries);
      setLastUpdated(new Date().toLocaleString('es-AR'));
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_COUNTRIES_KEY, JSON.stringify(countries));
        window.localStorage.setItem(LOCAL_COUNTRIES_VERSION_KEY, CURRENT_COUNTRIES_VERSION);
      }
    } catch (err) {
      setError('No se pudo generar el ranking');
    } finally {
      setLoading(false);
    }
  };

  const saveAnalysis = async () => {
    if (!canRecalculate) {
      setSaveMessage('No se puede guardar: revise los valores KPI y pesos.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSaveMessage(null);
      const response = await fetch('/api/analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario, weights, countries }),
      });

      const saved = await response.json();
      if (!response.ok) {
        throw new Error(saved?.error || 'Error al guardar los datos');
      }

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_COUNTRIES_KEY, JSON.stringify(countries));
        window.localStorage.setItem(LOCAL_COUNTRIES_VERSION_KEY, CURRENT_COUNTRIES_VERSION);
      }
      setSaveMessage('Datos guardados correctamente.');
    } catch (err) {
      setSaveMessage('No se pudo guardar la sesión de análisis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (results.length === 0 && kpis.length && countries.length) {
      void recalculateRanking();
    }
  }, [kpis, countries, results.length]);

  const handleWeightChange = (index: number, value: number) => {
    setWeights((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleCountryChange = (id: string, key: string, value: number) => {
    setCountries((prev) =>
      prev.map((country) => {
        if (country.id !== id) return country;
        return {
          ...country,
          kpis: country.kpis.map((kpi) => (kpi.key === key ? { ...kpi, value } : kpi)),
        };
      }),
    );
  };

  const handleCountryNameChange = (id: string, name: string) => {
    setCountries((prev) =>
      prev.map((country) => (country.id === id ? { ...country, name } : country)),
    );
  };

  const handleRemoveCountry = (id: string) => {
    const country = countries.find((item) => item.id === id);
    const confirmation = window.confirm(`¿Estás seguro de que quieres eliminar el mercado ${country?.name || 'nuevo'}?`);
    if (!confirmation) {
      return;
    }
    setCountries((prev) => prev.filter((country) => country.id !== id));
  };

  const handleAddCountry = () => {
    const nextId = `P${countries.length + 1}-${Date.now()}`;
    setCountries((prev) => [
      ...prev,
      {
        id: nextId,
        name: '',
        isoCode: '',
        kpis: kpis.map((kpi) => ({ key: kpi.key, value: 0 })),
      },
    ]);
  };

  const kpiLabel = (key: string) => {
    switch (key) {
      case 'demand':
        return 'Demanda';
      case 'growth':
        return 'Crecimiento';
      case 'price':
        return 'Precio';
      case 'tariff':
        return 'Arancel';
      case 'regulatory':
        return 'Regulatorio';
      default:
        return key;
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 rounded-[32px] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/70">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Gestión de mercados</p>
              <h1 className="mt-3 text-4xl font-semibold text-white">Mercados</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
                Ajusta los valores de mercado para evaluar oportunidades y recalcular el ranking.
              </p>
            </div>
            <div className="rounded-3xl bg-slate-950 p-6 text-sm text-slate-400">
              <p className="font-semibold text-slate-100">Última actualización</p>
              <p className="mt-2 text-white">{lastUpdated}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
            <div className="mb-4">
              <label htmlFor="country-search" className="mb-2 block text-sm font-semibold text-slate-300">
                Buscar país cargado
              </label>
              <input
                id="country-search"
                type="text"
                value={countrySearch}
                onChange={(event) => setCountrySearch(event.target.value)}
                placeholder="Ej. España o USA"
                className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400"
              />
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Mercados cargados</h2>
                <p className="mt-2 text-slate-400">Edita KPI por país o agrega nuevos mercados para el análisis.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleAddCountry}
                  className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
                >
                  Agregar mercado
                </button>
              </div>
            </div>



            <div className="mt-6 space-y-4">
              {filteredCountries.map((country) => (
                <div key={country.id} className="rounded-[28px] border border-slate-800 bg-slate-950 p-5 shadow-sm">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-2 w-full sm:max-w-lg">
                      <label className="block text-sm font-semibold text-slate-300">Nombre del país</label>
                      <input
                        type="text"
                        value={country.name}
                        placeholder="Ej. España"
                        onChange={(event) => handleCountryNameChange(country.id, event.target.value)}
                        className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400"
                      />
                      <p className="text-sm text-slate-500">ISO: {country.isoCode || 'pendiente'}</p>
                    </div>
                    <div className="flex flex-col gap-2 sm:items-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveCountry(country.id)}
                        className="rounded-full bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
                      >
                        Eliminar mercado
                      </button>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {country.kpis.map((kpi) => (
                      <label key={kpi.key} className="space-y-2 rounded-[28px] border border-slate-800 bg-slate-950 p-4">
                        <span className="block text-sm font-semibold text-slate-300">{kpiLabel(kpi.key)}</span>
                        <input
                          type="number"
                          min={0}
                          value={kpi.value}
                          onChange={(event) => handleCountryChange(country.id, kpi.key, Number(event.target.value))}
                          className={`w-full rounded-3xl border px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-400 ${isInvalidKpiValue(kpi.value) ? 'border-rose-500 bg-rose-950/80' : 'border-slate-700 bg-slate-950'}`}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              {filteredCountries.length === 0 ? (
                <div className="rounded-[28px] border border-slate-800 bg-slate-950 p-5 text-sm text-slate-400">
                  No se encontraron países cargados con ese criterio de búsqueda.
                </div>
              ) : null}
            </div>
          </section>

          <aside className="space-y-6">
            <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
              <h2 className="text-xl font-semibold text-white">Control de cálculo</h2>
              <p className="mt-3 text-slate-400">Ajusta los pesos y revisa las validaciones antes de recalcular.</p>
              <div className="mt-6 space-y-4">
                <div className="rounded-[28px] bg-slate-950 p-4 text-sm text-slate-300">
                  <p className="font-semibold text-slate-100">Suma de pesos</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{weightSum}%</p>
                </div>
                <button
                  type="button"
                  onClick={recalculateRanking}
                  disabled={!canRecalculate || loading}
                  className={`w-full rounded-full px-6 py-3 text-sm font-semibold text-white transition ${canRecalculate && !loading ? 'bg-emerald-500 hover:bg-emerald-400' : 'cursor-not-allowed bg-slate-700 text-slate-400'}`}
                >
                  Recalcular ranking
                </button>
                <button
                  type="button"
                  onClick={saveAnalysis}
                  disabled={!canRecalculate || loading}
                  className={`w-full rounded-full px-6 py-3 text-sm font-semibold text-white transition ${canRecalculate && !loading ? 'bg-sky-500 hover:bg-sky-400' : 'cursor-not-allowed bg-slate-700 text-slate-400'}`}
                >
                  Guardar datos
                </button>
              </div>
            </div>

            <div className="rounded-[32px] border border-slate-800 bg-slate-900 p-6 shadow-xl shadow-slate-950/40">
              <h2 className="text-xl font-semibold text-white">Ponderación de variables críticas</h2>
              <div className="mt-6 space-y-4">
                <div className="rounded-[28px] bg-slate-950 p-4 text-sm text-slate-300">
                  <p className="font-semibold text-slate-100">Límite regulatorio</p>
                  <p className="mt-2 text-slate-400">Si algún valor supera el umbral, se marcará como no conveniente.</p>
                </div>
                {weightWarning ? (
                  <div className="rounded-[28px] bg-amber-950/50 p-4 text-sm text-amber-200">{weightWarning}</div>
                ) : (
                  <div className="rounded-[28px] bg-slate-950 p-4 text-sm text-slate-300">La suma de pesos está en 100%.</div>
                )}
                {validationMessages.length > 0 ? (
                  <div className="rounded-[28px] bg-rose-950/60 p-4 text-sm text-rose-200">
                    {validationMessages.map((message) => (
                      <p key={message}>{message}</p>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </aside>
        </div>

        {error ? (
          <div className="mt-6 rounded-[32px] border border-rose-700 bg-rose-950/40 p-6 text-rose-200">{error}</div>
        ) : null}

        {saveMessage ? (
          <div className="mt-6 rounded-[32px] border border-slate-700 bg-slate-950 p-4 text-sm text-emerald-200">{saveMessage}</div>
        ) : null}
      </div>
    </main>
  );
}
