from flask import Flask, jsonify, request
from flask_cors import CORS
from graphs import PREDEFINED_GRAPHS
from algorithms import run_algorithm

app = Flask(__name__)
CORS(app)

@app.route('/api/graphs', methods=['GET'])
def get_graphs():
    # Return available predefined graphs without the full graph data (just metadata)
    graphs_info = {}
    for g_id, g_data in PREDEFINED_GRAPHS.items():
        graphs_info[g_id] = {
            'name': g_data['name'],
            'default_start': g_data['default_start'],
            'default_goal': g_data['default_goal'],
            'graph': g_data['graph'],
            'heuristics': g_data['heuristics']
        }
    return jsonify(graphs_info)

@app.route('/api/run', methods=['POST'])
def run():
    data = request.json
    graph_id = data.get('graph_id')
    start = data.get('start')
    goal = data.get('goal')
    algo = data.get('algorithm')
    
    if not all([graph_id, start, goal, algo]):
        return jsonify({"error": "Missing required parameters"}), 400
        
    if graph_id in PREDEFINED_GRAPHS:
        graph_data = PREDEFINED_GRAPHS[graph_id]
        graph = graph_data['graph']
        # If the goal is the same as the one we have heuristics for, use it. Otherwise, heuristics will be {}
        heuristics = graph_data['heuristics'].get(goal, {})
    else:
        # For custom graphs if implemented later
        graph = data.get('custom_graph_data', {})
        heuristics = data.get('custom_heuristics', {})
        
    try:
        result = run_algorithm(algo, graph, start, goal, heuristics)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5001)
