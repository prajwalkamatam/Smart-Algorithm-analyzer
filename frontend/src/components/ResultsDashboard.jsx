import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const PALETTE = {
  'BFS': '#3b82f6', 'DFS': '#8b5cf6', 'UCS': '#10b981',
  'GBFS': '#f59e0b', 'A*': '#ef4444'
};

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{
      background: '#fff', border: '1px solid var(--border-hover)',
      borderRadius: 'var(--radius-md)', padding: '8px 14px',
      boxShadow: 'var(--shadow-lg)',
    }}>
      <p className="text-[11px] font-medium" style={{ color: 'var(--text-2)' }}>{d.payload.name}</p>
      <p className="mono tabular text-[15px] font-semibold mt-0.5" style={{ color: d.payload.color }}>
        {d.value.toFixed(d.dataKey === 'time' ? 3 : 0)}
        <span className="text-[10px] ml-1" style={{ color: 'var(--text-3)' }}>{d.dataKey === 'time' ? 'ms' : 'nodes'}</span>
      </p>
    </div>
  );
};

const ResultsDashboard = ({ results }) => {
  const algos = Object.keys(results);

  const data = algos.map(a => ({
    name: a,
    time: results[a].time * 1000,
    nodes: results[a].nodes_expanded,
    color: PALETTE[a] || '#71717a',
  }));

  const best = (field) => {
    let b = algos[0];
    algos.forEach(a => {
      const v = field === 'time' ? results[a].time : field === 'nodes' ? results[a].nodes_expanded : (results[a].path?.length ?? Infinity);
      const bv = field === 'time' ? results[b].time : field === 'nodes' ? results[b].nodes_expanded : (results[b].path?.length ?? Infinity);
      if (v < bv) b = a;
    });
    return b;
  };

  const stats = [
    { label: 'Fastest', algo: best('time'), value: `${(results[best('time')].time * 1000).toFixed(2)}ms`, color: PALETTE[best('time')] },
    { label: 'Fewest Expanded', algo: best('nodes'), value: `${results[best('nodes')].nodes_expanded} nodes`, color: PALETTE[best('nodes')] },
    { label: 'Shortest Path', algo: best('path'), value: results[best('path')].path ? `${results[best('path')].path.length} steps` : '—', color: PALETTE[best('path')] },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between">
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight" style={{ color: 'var(--text-0)' }}>Results</h2>
          <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-3)' }}>
            Comparing {algos.length} algorithm{algos.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-3">
          {algos.map(a => (
            <div key={a} className="flex items-center gap-1.5">
              <div className="algo-dot algo-dot-active" style={{ background: PALETTE[a] }} />
              <span className="mono text-[11px]" style={{ color: 'var(--text-2)' }}>{a}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="card p-5 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--text-3)' }}>{s.label}</p>
            <p className="mono tabular text-[26px] font-bold leading-none" style={{ color: s.color }}>{s.algo}</p>
            <p className="mono text-[11px] mt-2" style={{ color: 'var(--text-2)' }}>{s.value}</p>
            <div className="mt-4" style={{ height: 2, borderRadius: 1, background: `linear-gradient(90deg, ${s.color}, transparent)`, opacity: 0.2 }} />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { key: 'time', label: 'Execution Time', unit: 'ms' },
          { key: 'nodes', label: 'Nodes Expanded', unit: 'count' },
        ].map((chart, ci) => (
          <div key={chart.key} className="card p-5 animate-slide-up" style={{ animationDelay: `${(ci + 3) * 60}ms` }}>
            <div className="flex items-baseline justify-between mb-5">
              <p className="text-[13px] font-medium" style={{ color: 'var(--text-1)' }}>{chart.label}</p>
              <span className="mono text-[10px]" style={{ color: 'var(--text-3)' }}>{chart.unit}</span>
            </div>
            <div style={{ width: '100%', height: 230 }}>
              <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={100}>
                <BarChart data={data} margin={{ top: 0, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-3)" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text-2)', fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }} />
                  <YAxis axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text-3)', fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                  <Bar dataKey={chart.key} radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {data.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.8} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* Paths */}
      <div className="card-flush animate-slide-up stagger-6">
        <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
          <p className="text-[13px] font-medium" style={{ color: 'var(--text-1)' }}>Paths</p>
          <p className="mono text-[10px]" style={{ color: 'var(--text-3)' }}>time · nodes · steps</p>
        </div>
        {algos.map((algo, idx) => (
          <div key={algo}
            className="flex items-center gap-4 px-5 py-3.5 transition-colors"
            style={{ borderBottom: idx < algos.length - 1 ? '1px solid var(--border)' : 'none' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span className="badge flex-shrink-0" style={{
              background: `${PALETTE[algo]}10`, color: PALETTE[algo],
              minWidth: 38, justifyContent: 'center',
            }}>{algo}</span>

            <div className="flex-1 overflow-x-auto flex items-center gap-1" style={{ scrollbarWidth: 'none' }}>
              {results[algo].path ? results[algo].path.map((node, i) => (
                <React.Fragment key={i}>
                  <span className="mono text-[11px] font-medium px-1.5 py-0.5 rounded-[5px]"
                    style={{ background: 'var(--bg-2)', color: 'var(--text-1)' }}>{node}</span>
                  {i < results[algo].path.length - 1 && <span style={{ color: 'var(--text-3)', fontSize: 9 }}>→</span>}
                </React.Fragment>
              )) : (
                <span className="text-[11px] italic" style={{ color: 'var(--text-3)' }}>No path found</span>
              )}
            </div>

            <div className="flex items-center gap-4 flex-shrink-0 mono text-[10px] tabular" style={{ color: 'var(--text-3)' }}>
              <span>{(results[algo].time * 1000).toFixed(2)}<span style={{ opacity: 0.5 }}>ms</span></span>
              <span>{results[algo].nodes_expanded}<span style={{ opacity: 0.5 }}>n</span></span>
              <span>{results[algo].path?.length ?? 0}<span style={{ opacity: 0.5 }}>s</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResultsDashboard;
