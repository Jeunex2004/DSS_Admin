import type { CountryResult } from '@/types/dss';

interface CountryTableProps {
  results: CountryResult[];
}

const alertStyles = {
  GREEN: 'bg-emerald-100 text-emerald-800',
  YELLOW: 'bg-amber-100 text-amber-800',
  RED: 'bg-rose-100 text-rose-800',
};

export function CountryTable({ results }: CountryTableProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-left">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold">País</th>
              <th className="px-6 py-4 text-sm font-semibold">Puntaje</th>
              <th className="px-6 py-4 text-sm font-semibold">Regulatorio</th>
              <th className="px-6 py-4 text-sm font-semibold">Semáforo</th>
              <th className="px-6 py-4 text-sm font-semibold">Insight</th>
            </tr>
          </thead>
          <tbody>
            {results.map((country) => {
              const regulatory = country.kpis.find((kpi) => kpi.key === 'regulatory')?.value ?? 0;
              return (
                <tr key={country.id} className="border-t border-slate-100">
                  <td className="px-6 py-4 text-sm text-slate-800">{country.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{(country.score * 100).toFixed(1)}%</td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                    <span className={regulatory >= 55 ? 'text-rose-600' : 'text-slate-700'}>{regulatory}%</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${alertStyles[country.alertLevel]}`}>
                      {country.alertLevel}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{country.explanation}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
