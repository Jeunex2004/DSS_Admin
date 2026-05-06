import type { KpiDefinition } from '@/types/dss';

interface WeightEditorProps {
  kpis: KpiDefinition[];
  weights: number[];
  onWeightChange: (index: number, value: number) => void;
}

export function WeightEditor({ kpis, weights, onWeightChange }: WeightEditorProps) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">Pesos de KPI</h2>
      <p className="mt-2 text-slate-600">Ajusta la importancia relativa de cada KPI para el cálculo.</p>
      <div className="mt-6 space-y-4">
        {kpis.map((kpi, index) => (
          <div key={kpi.key} className="space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-slate-900">{kpi.name}</p>
                <p className="text-sm text-slate-500">{kpi.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weights[index]}
                  onChange={(event) => onWeightChange(index, Number(event.target.value))}
                  className="w-20 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                />
                <span className="text-sm font-semibold text-slate-700">%</span>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={weights[index]}
              onChange={(event) => onWeightChange(index, Number(event.target.value))}
              className="w-full accent-sky-500"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
