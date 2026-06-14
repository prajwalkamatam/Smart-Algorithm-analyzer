import React, { useState, useEffect } from 'react';

const PALETTE = {
  'BFS': '#3b82f6', 'DFS': '#8b5cf6', 'UCS': '#10b981',
  'GBFS': '#f59e0b', 'A*': '#ef4444'
};

const ExecutionTrace = ({ results }) => {
  const algos = Object.keys(results);
  const [selectedAlgo, setSelectedAlgo] = useState(algos[0]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const trace = results[selectedAlgo]?.trace || [];
  const max = Math.max(trace.length - 1, 0);

  useEffect(() => { setStep(0); setPlaying(false); }, [selectedAlgo]);

  useEffect(() => {
    if (!playing || step >= max) { if (step >= max) setPlaying(false); return; }
    const id = setTimeout(() => setStep(s => s + 1), 550);
    return () => clearTimeout(id);
  }, [playing, step, max]);

  if (!trace.length) return null;

  const safeStep = Math.min(step, max);
  const cur = trace[safeStep];
  const color = PALETTE[selectedAlgo] || '#71717a';
  const pct = max > 0 ? (safeStep / max) * 100 : 100;
  const isGoal = safeStep === max && results[selectedAlgo]?.path;

  return (
    <div className="card-flush animate-slide-up stagger-5">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight" style={{ color: 'var(--text-0)' }}>Execution Trace</h2>
          <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-3)' }}>Step-by-step decision reasoning</p>
        </div>

        <div className="flex gap-0.5 p-[3px] rounded-[10px]" style={{ background: 'var(--bg-2)' }}>
          {algos.map(a => (
            <button
              key={a}
              onClick={() => setSelectedAlgo(a)}
              className="px-3 py-[6px] rounded-[8px] text-[11px] font-semibold mono transition-all"
              style={{
                background: selectedAlgo === a ? 'var(--bg-0)' : 'transparent',
                color: selectedAlgo === a ? 'var(--text-0)' : 'var(--text-3)',
                boxShadow: selectedAlgo === a ? 'var(--shadow-sm)' : 'none',
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 space-y-5">

        {/* Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {[
              { label: '↺', action: () => { setStep(0); setPlaying(false); }, disabled: step === 0 },
              { label: '‹', action: () => setStep(s => Math.max(0, s - 1)), disabled: step === 0 },
              { label: playing ? '❚❚' : '▶', action: () => setPlaying(p => !p), disabled: false, primary: true },
              { label: '›', action: () => setStep(s => Math.min(max, s + 1)), disabled: step === max },
            ].map((btn, i) => (
              <button
                key={i}
                onClick={btn.action}
                disabled={btn.disabled}
                className="flex items-center justify-center rounded-[8px] text-[12px] transition-all disabled:opacity-20"
                style={{
                  width: btn.primary ? 36 : 32,
                  height: btn.primary ? 36 : 32,
                  background: btn.primary ? color : 'var(--bg-2)',
                  color: btn.primary ? '#fff' : 'var(--text-1)',
                  border: `1px solid ${btn.primary ? 'transparent' : 'var(--border)'}`,
                  boxShadow: btn.primary ? `0 2px 10px ${color}25` : 'none',
                  fontSize: btn.primary ? 11 : 14,
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="flex-1 flex items-center gap-3">
            <div className="flex-1 h-[3px] rounded-full overflow-hidden" style={{ background: 'var(--bg-3)' }}>
              <div className="h-full rounded-full" style={{
                width: `${pct}%`, background: color,
                transition: 'width 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
              }} />
            </div>
            <span className="mono text-[11px] tabular flex-shrink-0" style={{ color: 'var(--text-3)', minWidth: 50, textAlign: 'right' }}>
              {safeStep + 1} / {max + 1}
            </span>
          </div>

          {isGoal && (
            <span className="badge animate-scale" style={{ background: 'rgba(16,185,129,0.08)', color: '#10b981', border: '1px solid rgba(16,185,129,0.15)' }}>
              Goal reached
            </span>
          )}
        </div>

        {/* Scrubber */}
        <input type="range" min={0} max={max} value={safeStep}
          onChange={e => { setStep(+e.target.value); setPlaying(false); }} />

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

          {/* Current + Reasoning */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-[12px] p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--border)' }}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-2" style={{ color: 'var(--text-3)' }}>Exploring</p>
              <div className="flex items-baseline gap-3">
                <span className="mono text-[32px] font-bold leading-none" style={{ color }}>{cur.current_node}</span>
                <div className="algo-dot algo-dot-active" style={{ background: color, marginBottom: 2 }} />
              </div>
            </div>

            <div className="rounded-[12px] p-4" style={{ background: 'var(--bg-1)', border: '1px solid var(--border)' }}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] mb-2" style={{ color: 'var(--text-3)' }}>Reasoning</p>
              <p className="mono text-[11px] leading-[1.7]" style={{ color: 'var(--text-1)' }}>{cur.explanation}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[10px] p-3 text-center" style={{ background: 'var(--bg-1)', border: '1px solid var(--border)' }}>
                <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Frontier</p>
                <p className="mono tabular text-[20px] font-bold mt-1" style={{ color }}>{cur.open_set.length}</p>
              </div>
              <div className="rounded-[10px] p-3 text-center" style={{ background: 'var(--bg-1)', border: '1px solid var(--border)' }}>
                <p className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Explored</p>
                <p className="mono tabular text-[20px] font-bold mt-1" style={{ color: 'var(--text-1)' }}>{cur.closed_set.length}</p>
              </div>
            </div>
          </div>

          {/* Frontier */}
          <div className="lg:col-span-4 rounded-[12px] flex flex-col" style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', height: 380 }}>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-[12px] font-medium" style={{ color: 'var(--text-1)' }}>Frontier</span>
              <span className="badge" style={{ background: `${color}10`, color }}>{cur.open_set.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {cur.open_set.length > 0 ? cur.open_set.map((item, i) => (
                <div key={i} className="px-3 py-2 rounded-[8px] transition-colors"
                  style={{ background: 'var(--bg-0)', border: '1px solid var(--border)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div className="flex items-center justify-between">
                    <span className="mono text-[12px] font-semibold" style={{ color: 'var(--text-0)' }}>{item.node}</span>
                    <div className="flex gap-2 mono text-[9px] font-medium" style={{ color: 'var(--text-3)' }}>
                      {item.cost !== undefined && <span className="px-1.5 py-0.5 rounded" style={{ background: 'rgba(16,185,129,0.06)' }}>g={item.cost}</span>}
                      {item.h_cost !== undefined && <span className="px-1.5 py-0.5 rounded" style={{ background: 'rgba(245,158,11,0.06)' }}>h={item.h_cost}</span>}
                      {item.f_cost !== undefined && <span className="px-1.5 py-0.5 rounded" style={{ background: 'rgba(239,68,68,0.06)' }}>f={item.f_cost}</span>}
                      {item.g_cost !== undefined && item.f_cost !== undefined && <span className="px-1.5 py-0.5 rounded" style={{ background: 'rgba(16,185,129,0.06)' }}>g={item.g_cost}</span>}
                    </div>
                  </div>
                  <p className="mono text-[9px] mt-1 truncate" style={{ color: 'var(--text-3)' }}>{item.path.join(' → ')}</p>
                </div>
              )) : (
                <div className="h-full flex items-center justify-center text-[11px]" style={{ color: 'var(--text-3)' }}>Empty</div>
              )}
            </div>
          </div>

          {/* Explored */}
          <div className="lg:col-span-4 rounded-[12px] flex flex-col" style={{ background: 'var(--bg-1)', border: '1px solid var(--border)', height: 380 }}>
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-[12px] font-medium" style={{ color: 'var(--text-1)' }}>Explored</span>
              <span className="badge" style={{ background: 'var(--bg-2)', color: 'var(--text-2)' }}>{cur.closed_set.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {cur.closed_set.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {cur.closed_set.map((node, i) => (
                    <span key={i} className="mono text-[11px] font-medium px-2.5 py-1.5 rounded-[6px] transition-all"
                      style={{ background: 'var(--bg-0)', color: 'var(--text-2)', border: '1px solid var(--border)' }}
                      onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-0)'; e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      {node}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-[11px]" style={{ color: 'var(--text-3)' }}>Empty</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutionTrace;
