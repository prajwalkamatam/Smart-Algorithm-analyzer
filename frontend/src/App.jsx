import React, { useState } from 'react';
import Analyzer from './components/Analyzer';
import GraphBuilder from './components/GraphBuilder';

function App() {
  const [currentView, setCurrentView] = useState('analyzer');
  const [customGraph, setCustomGraph] = useState(null);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-1)' }}>
      {/* Global App Header with Navigation */}
      <header style={{ background: 'var(--bg-0)' }}>
        <div style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between px-6 h-[56px]">
            {/* Branding */}
            <div className="flex items-center gap-3">
              <div style={{
                width: 28, height: 28, borderRadius: 'var(--radius-sm)',
                background: 'linear-gradient(135deg, var(--accent), var(--accent-dim))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: '#fff',
                boxShadow: '0 2px 8px rgba(99, 102, 241, 0.25)',
              }}>A</div>
              <span className="text-[15px] font-semibold tracking-tight" style={{ color: 'var(--text-0)' }}>
                Smart Algorithm Analyzer
              </span>
            </div>

            {/* Navigation Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-lg">
              {[
                { id: 'analyzer', label: 'Analyzer' },
                { id: 'builder', label: 'Graph Builder' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setCurrentView(tab.id)}
                  className="px-4 py-1.5 rounded-md text-[13px] font-semibold transition-all"
                  style={{
                    background: currentView === tab.id ? '#fff' : 'transparent',
                    color: currentView === tab.id ? 'var(--text-0)' : 'var(--text-2)',
                    boxShadow: currentView === tab.id ? 'var(--shadow-sm)' : 'none',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            
            {/* Version */}
            <div className="mono text-[11px] tabular" style={{ color: 'var(--text-3)' }}>v2.0</div>
          </div>
        </div>
        <div className="header-accent" />
      </header>

      {/* Main Content Area */}
      {currentView === 'analyzer' ? (
        <Analyzer customGraph={customGraph} />
      ) : (
        <GraphBuilder onSave={(graph) => {
          setCustomGraph(graph);
          setCurrentView('analyzer');
        }} />
      )}
    </div>
  );
}

export default App;
