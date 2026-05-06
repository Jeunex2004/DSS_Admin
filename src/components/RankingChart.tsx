import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { CountryResult, ScenarioType } from '@/types/dss';

interface RankingChartProps {
  results: CountryResult[];
  maxItems?: number;
}

const alertColor = (level: CountryResult['alertLevel']) => {
  return level === 'GREEN' ? '#16a34a' : level === 'YELLOW' ? '#f59e0b' : '#ef4444';
};

export function RankingChart({ results, maxItems }: RankingChartProps) {
  const displayResults = maxItems ? results.slice(0, maxItems) : results;
  const chartHeight = Math.max(250, displayResults.length * 40 + 50);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-xl shadow-slate-950/40">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-100">Ranking de Mercados</h2>
          <p className="text-sm text-slate-400">Comparativa basada en puntaje final y riesgo regulatorio.</p>
        </div>
      </div>
      <div style={{ height: `${chartHeight}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={displayResults} layout="vertical" margin={{ top: 10, right: 20, left: 100, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis type="number" domain={[0, 1]} tickFormatter={(value) => `${Math.round(value * 100)}%`} tick={{ fill: '#cbd5e1', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#cbd5e1', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(value: number) => `${(value * 100).toFixed(1)}%`} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#e2e8f0' }} itemStyle={{ color: '#e2e8f0' }} cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }} />
            <Bar dataKey="score" radius={[12, 12, 12, 12]} isAnimationActive={false}>
              {displayResults.map((entry) => (
                <Cell key={entry.id} fill={alertColor(entry.alertLevel)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
