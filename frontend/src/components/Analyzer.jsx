import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ResultsDashboard from './ResultsDashboard';
import ExecutionTrace from './ExecutionTrace';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001/api';

const ALGORITHMS = [
  { key: 'BFS', name: 'Breadth-First Search', color: '#3b82f6' },
  { key: 'DFS', name: 'Depth-First Search', color: '#8b5cf6' },
  { key: 'UCS', name: 'Uniform Cost Search', color: '#10b981' },
  { key: 'GBFS', name: 'Greedy Best-First', color: '#f59e0b' },
  { key: 'A*', name: 'A* Search', color: '#ef4444' },
];

function Analyzer({ customGraph }) {
  const [graphs, setGraphs] = useState({});
  const [selectedGraphId, setSelectedGraphId] = useState('');
  const [startNode, setStartNode] = useState('');
  const [goalNode, setGoalNode] = useState('');
  const [selectedAlgos, setSelectedAlgos] = useState({
    'BFS': true, 'DFS': false, 'UCS': true, 'GBFS': false, 'A*': true
  });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE}/graphs`)
      .then(res => {
        let loadedGraphs = res.data;
        if (customGraph) {
          loadedGraphs = { custom: customGraph, ...loadedGraphs };
        }
        setGraphs(loadedGraphs);
        
        const first = Object.keys(loadedGraphs)[0];
        if (first) {
          setSelectedGraphId(first);
          setStartNode(loadedGraphs[first].default_start);
          setGoalNode(loadedGraphs[first].default_goal);
        }
      })
      .catch(() => setError("Unable to reach backend."));
  }, [customGraph]);

  const handleGraphChange = (e) => {
    const id = e.target.value;
    setSelectedGraphId(id);
    if (graphs[id]) {
      setStartNode(graphs[id].default_start);
      setGoalNode(graphs[id].default_goal);
    }
    setResults(null);
  };

  const toggleAlgo = (key) => setSelectedAlgos(p => ({ ...p, [key]: !p[key] }));

  const handleRun = async () => {
    const chosen = Object.keys(selectedAlgos).filter(a => selectedAlgos[a]);
    if (!chosen.length) return setError("Select at least one algorithm.");
    if (!startNode || !goalNode) return setError("Set start and goal nodes.");

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const all = await Promise.all(
        chosen.map(algo => {
          const payload = {
            graph_id: selectedGraphId,
            start: startNode,
            goal: goalNode,
            algorithm: algo
          };
          if (selectedGraphId === 'custom' && customGraph) {
            payload.custom_graph_data = customGraph.graph;
            payload.custom_heuristics = customGraph.heuristics[goalNode] || {};
          }
          return axios.post(`${API_BASE}/run`, payload).then(r => ({ algo, data: r.data }));
        })
      );
      const res = {};
      all.forEach(r => { res[r.algo] = r.data; });
      setResults(res);
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const nodes = selectedGraphId && graphs[selectedGraphId]
    ? Object.keys(graphs[selectedGraphId].graph) : [];
  const selectedCount = Object.values(selectedAlgos).filter(Boolean).length;

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Sidebar */}
      <aside className="flex flex-col overflow-y-auto" style={{
        width: 300, borderRight: '1px solid var(--border)', background: 'var(--bg-0)',
      }}>
        <div className="flex-1 p-5 space-y-8">

          {/* Graph */}
          <section className="animate-enter">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] mb-3" style={{ color: 'var(--text-3)' }}>Graph</h3>
            <div className="space-y-3">
              <select value={selectedGraphId} onChange={handleGraphChange}>
                {Object.entries(graphs).map(([id, g]) => <option key={id} value={id}>{g.name}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium mb-1.5" style={{ color: 'var(--text-3)' }}>Start</label>
                  <select value={startNode} onChange={e => setStartNode(e.target.value)}>
                    {nodes.map(n => <option key={`s-${n}`} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1.5" style={{ color: 'var(--text-3)' }}>Goal</label>
                  <select value={goalNode} onChange={e => setGoalNode(e.target.value)}>
                    {nodes.map(n => <option key={`g-${n}`} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>
              {startNode && goalNode && (
                <div className="flex items-center justify-center gap-2 py-2 animate-fade">
                  <span className="mono text-[12px] font-medium px-2.5 py-1 rounded-md"
                    style={{ background: 'rgba(99,102,241,0.08)', color: 'var(--accent)', border: '1px solid rgba(99,102,241,0.15)' }}>
                    {startNode}
                  </span>
                  <span style={{ color: 'var(--text-3)', fontSize: 10 }}>→</span>
                  <span className="mono text-[12px] font-medium px-2.5 py-1 rounded-md"
                    style={{ background: 'rgba(239,68,68,0.06)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.12)' }}>
                    {goalNode}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Algorithms */}
          <section className="animate-enter stagger-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--text-3)' }}>Algorithms</h3>
              <span className="badge" style={{ background: 'var(--accent-surface)', color: 'var(--accent)' }}>{selectedCount}</span>
            </div>
            <div className="space-y-1">
              {ALGORITHMS.map(({ key, name, color }) => {
                const active = selectedAlgos[key];
                return (
                  <button
                    key={key}
                    onClick={() => toggleAlgo(key)}
                    className="w-full flex items-center gap-3 px-3 py-[10px] rounded-[10px] text-left transition-all"
                    style={{
                      background: active ? 'var(--bg-2)' : 'transparent',
                      border: `1px solid ${active ? 'var(--border-hover)' : 'transparent'}`,
                      color: active ? 'var(--text-0)' : 'var(--text-2)',
                    }}
                    onMouseEnter={e => {
                      if (!active) { e.currentTarget.style.background = 'var(--bg-1)'; e.currentTarget.style.borderColor = 'var(--border)'; }
                    }}
                    onMouseLeave={e => {
                      if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: 5, flexShrink: 0,
                      border: active ? 'none' : '1.5px solid var(--bg-4)',
                      background: active ? color : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                      boxShadow: active ? `0 2px 6px ${color}35` : 'none',
                    }}>
                      {active && (
                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7"/></svg>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium leading-tight">{key}</div>
                      <div className="text-[11px] leading-tight" style={{ color: 'var(--text-3)' }}>{name}</div>
                    </div>
                    <div className={`algo-dot ml-auto ${active ? 'algo-dot-active' : ''}`}
                      style={{ background: color, opacity: active ? 1 : 0.25 }} />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Run */}
        <div className="p-5" style={{ borderTop: '1px solid var(--border)' }}>
          {error && (
            <div className="mb-3 px-3 py-2 rounded-[8px] text-[12px] animate-scale"
              style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.12)', color: 'var(--danger)' }}>
              {error}
            </div>
          )}
          <button onClick={handleRun} disabled={loading} className="btn-run">
            {loading ? 'Running…' : 'Run Analysis'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto" style={{ background: 'var(--bg-1)' }}>
        {results ? (
          <div className="p-8 max-w-[1100px] mx-auto space-y-10 animate-enter">
            <ResultsDashboard results={results} />
            <ExecutionTrace results={results} />
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center animate-fade" style={{ maxWidth: 340 }}>
              <div style={{
                width: 48, height: 48, margin: '0 auto 20px', borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-0)', border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 20, boxShadow: 'var(--shadow-sm)',
              }}>
                <span style={{ opacity: 0.3 }}>⌘</span>
              </div>
              <p className="text-[15px] font-medium" style={{ color: 'var(--text-1)' }}>No results yet</p>
              <p className="text-[13px] mt-2 leading-relaxed" style={{ color: 'var(--text-3)' }}>
                Configure your graph and algorithms in the sidebar, then run the analysis to compare search strategies.
              </p>
              <div className="flex items-center justify-center gap-2 mt-5">
                {ALGORITHMS.filter(a => selectedAlgos[a.key]).map(a => (
                  <div key={a.key} className="algo-dot algo-dot-active" style={{ background: a.color }} />
                ))}
                {selectedCount > 0 && (
                  <span className="mono text-[11px] ml-1" style={{ color: 'var(--text-3)' }}>{selectedCount} selected</span>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Analyzer;
