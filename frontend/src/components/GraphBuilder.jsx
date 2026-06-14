import React, { useState, useRef, useEffect } from 'react';

// Generates next node label: A, B, ..., Z, AA, AB, ...
const getNextLabel = (nodes) => {
  const existing = new Set(nodes.map(n => n.id));
  let i = 0;
  while (true) {
    let label = '';
    let curr = i;
    do {
      label = String.fromCharCode(65 + (curr % 26)) + label;
      curr = Math.floor(curr / 26) - 1;
    } while (curr >= 0);
    if (!existing.has(label)) return label;
    i++;
  }
};

const GraphBuilder = ({ onSave }) => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [mode, setMode] = useState('add_node'); // 'add_node', 'add_edge', 'delete'
  const [edgeStartNode, setEdgeStartNode] = useState(null);
  const [draggedNode, setDraggedNode] = useState(null);
  
  const svgRef = useRef(null);

  // SVG coordinates mapping
  const getMouseCoords = (e) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const CTM = svgRef.current.getScreenCTM();
    return {
      x: (e.clientX - CTM.e) / CTM.a,
      y: (e.clientY - CTM.f) / CTM.d
    };
  };

  const handleSvgClick = (e) => {
    if (mode === 'add_node') {
      const coords = getMouseCoords(e);
      // Check if clicking on an existing node to prevent overlapping
      if (e.target.tagName !== 'svg') return;
      
      const newNode = {
        id: getNextLabel(nodes),
        x: coords.x,
        y: coords.y
      };
      setNodes([...nodes, newNode]);
    } else if (mode === 'add_edge') {
      // Handled by node clicks
      setEdgeStartNode(null);
    }
  };

  const handleNodeClick = (e, nodeId) => {
    e.stopPropagation();
    if (mode === 'add_edge') {
      if (!edgeStartNode) {
        setEdgeStartNode(nodeId);
      } else {
        if (edgeStartNode !== nodeId) {
          // Check if edge already exists
          const exists = edges.some(edge => 
            (edge.source === edgeStartNode && edge.target === nodeId) ||
            (edge.source === nodeId && edge.target === edgeStartNode)
          );
          
          if (!exists) {
            const weightStr = prompt("Enter edge weight:", "1");
            if (weightStr !== null) {
              const weight = parseInt(weightStr, 10);
              if (!isNaN(weight)) {
                setEdges([...edges, { source: edgeStartNode, target: nodeId, weight }]);
              }
            }
          }
        }
        setEdgeStartNode(null);
      }
    } else if (mode === 'delete') {
      setNodes(nodes.filter(n => n.id !== nodeId));
      setEdges(edges.filter(e => e.source !== nodeId && e.target !== nodeId));
    }
  };

  const handleEdgeClick = (e, edgeIndex) => {
    e.stopPropagation();
    if (mode === 'delete') {
      setEdges(edges.filter((_, i) => i !== edgeIndex));
    }
  };

  const handleNodeMouseDown = (e, nodeId) => {
    if (mode === 'add_node') {
      setDraggedNode(nodeId);
    }
  };

  const handleMouseMove = (e) => {
    if (draggedNode && mode === 'add_node') {
      const coords = getMouseCoords(e);
      setNodes(nodes.map(n => n.id === draggedNode ? { ...n, x: coords.x, y: coords.y } : n));
    }
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
  };

  // Convert canvas graph to backend payload format
  const handleSave = () => {
    if (nodes.length < 2) return alert("Add at least 2 nodes to save.");
    
    const graphData = {};
    nodes.forEach(n => { graphData[n.id] = {}; });
    
    // Undirected graph
    edges.forEach(e => {
      graphData[e.source][e.target] = e.weight;
      graphData[e.target][e.source] = e.weight;
    });

    // Compute heuristics (Euclidean distance mapped to scale)
    const heuristics = {};
    nodes.forEach(goal => {
      heuristics[goal.id] = {};
      nodes.forEach(n => {
        const dx = n.x - goal.x;
        const dy = n.y - goal.y;
        // Divide by 20 to make heuristics roughly match standard weight scale
        heuristics[goal.id][n.id] = Math.round(Math.sqrt(dx*dx + dy*dy) / 20);
      });
    });

    const customGraph = {
      name: 'Custom Graph',
      graph: graphData,
      heuristics: heuristics,
      default_start: nodes[0].id,
      default_goal: nodes[nodes.length - 1].id
    };

    onSave(customGraph);
  };

  return (
    <div className="flex flex-col flex-1 bg-white animate-enter">
      {/* Builder Toolbar */}
      <div className="h-14 flex items-center justify-between px-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-100 p-1 rounded-lg">
            {[
              { id: 'add_node', label: 'Add Nodes' },
              { id: 'add_edge', label: 'Connect' },
              { id: 'delete', label: 'Delete' },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => { setMode(m.id); setEdgeStartNode(null); }}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold transition-all`}
                style={{
                  background: mode === m.id ? '#fff' : 'transparent',
                  color: mode === m.id ? 'var(--text-0)' : 'var(--text-2)',
                  boxShadow: mode === m.id ? 'var(--shadow-sm)' : 'none',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-gray-400 ml-3">
            {mode === 'add_node' && 'Click canvas to add node. Drag nodes to move.'}
            {mode === 'add_edge' && 'Click two nodes to connect them.'}
            {mode === 'delete' && 'Click a node or edge to delete it.'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { setNodes([]); setEdges([]); }} 
            className="text-[12px] font-medium text-gray-500 hover:text-red-500 transition-colors">
            Clear All
          </button>
          <button onClick={handleSave} className="btn-run" style={{ padding: '8px 16px', width: 'auto' }}>
            Save & Analyze
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative overflow-auto" style={{ background: 'var(--bg-1)' }}>
        {/* Dot pattern background */}
        <div className="absolute top-0 left-0 pointer-events-none opacity-[0.03]" style={{
          width: 4000, height: 4000,
          backgroundImage: 'radial-gradient(circle at 2px 2px, #000 1px, transparent 0)',
          backgroundSize: '24px 24px'
        }} />
        
        <svg
          ref={svgRef}
          className="cursor-crosshair"
          style={{ width: 4000, height: 4000 }}
          onClick={handleSvgClick}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Edges */}
          {edges.map((edge, i) => {
            const source = nodes.find(n => n.id === edge.source);
            const target = nodes.find(n => n.id === edge.target);
            if (!source || !target) return null;
            
            const isHoverable = mode === 'delete';
            const midX = (source.x + target.x) / 2;
            const midY = (source.y + target.y) / 2;
            
            return (
              <g key={i} onClick={(e) => handleEdgeClick(e, i)} className={isHoverable ? "cursor-pointer" : ""}>
                {/* Invisible thicker line for easier clicking */}
                {isHoverable && <line x1={source.x} y1={source.y} x2={target.x} y2={target.y} stroke="transparent" strokeWidth="15" />}
                <line
                  x1={source.x} y1={source.y} x2={target.x} y2={target.y}
                  stroke={isHoverable ? "var(--danger)" : "var(--border-hover)"}
                  strokeWidth="2"
                  className="transition-colors"
                />
                <rect x={midX - 10} y={midY - 10} width="20" height="20" fill="var(--bg-0)" rx="4" stroke="var(--border)" />
                <text x={midX} y={midY} textAnchor="middle" dominantBaseline="central" fontSize="10" fill="var(--text-1)" className="mono font-medium pointer-events-none">
                  {edge.weight}
                </text>
              </g>
            );
          })}

          {/* Active edge line (when drawing) */}
          {mode === 'add_edge' && edgeStartNode && (
            <line 
              x1={nodes.find(n => n.id === edgeStartNode)?.x} 
              y1={nodes.find(n => n.id === edgeStartNode)?.y} 
              x2={nodes.find(n => n.id === edgeStartNode)?.x} 
              y2={nodes.find(n => n.id === edgeStartNode)?.y} 
              stroke="var(--accent)" strokeWidth="2" strokeDasharray="5,5" 
            />
            /* We don't dynamically trace to mouse to keep it simple, user just clicks the target */
          )}

          {/* Nodes */}
          {nodes.map(node => {
            const isSelected = edgeStartNode === node.id;
            return (
              <g key={node.id} 
                transform={`translate(${node.x}, ${node.y})`}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                onClick={(e) => handleNodeClick(e, node.id)}
                className={mode === 'add_node' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}
              >
                <circle 
                  r="20" 
                  fill={isSelected ? "var(--accent-surface)" : "var(--bg-0)"} 
                  stroke={isSelected ? "var(--accent)" : mode === 'delete' ? "var(--danger)" : "var(--text-0)"} 
                  strokeWidth="2.5" 
                  className="transition-colors"
                />
                <text textAnchor="middle" dominantBaseline="central" fontSize="14" fill="var(--text-0)" className="mono font-bold pointer-events-none">
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default GraphBuilder;
