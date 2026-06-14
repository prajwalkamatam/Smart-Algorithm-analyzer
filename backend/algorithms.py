import heapq
import time

def run_bfs(graph, start, goal):
    start_time = time.time()
    queue = [(start, [start])]
    closed_set = set()
    trace = []
    nodes_expanded = 0
    
    while queue:
        current, path = queue.pop(0)
        
        trace.append({
            "current_node": current,
            "open_set": [{"node": n, "path": p} for n, p in queue],
            "closed_set": list(closed_set),
            "explanation": f"Dequeueing {current} from the front of the queue."
        })
        
        if current == goal:
            return {"path": path, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}
            
        if current not in closed_set:
            closed_set.add(current)
            nodes_expanded += 1
            for neighbor in graph.get(current, {}):
                if neighbor not in closed_set:
                    # In BFS, typically we check goal upon generating, but for consistency we check when dequeuing
                    queue.append((neighbor, path + [neighbor]))
                    
    return {"path": None, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}

def run_dfs(graph, start, goal):
    start_time = time.time()
    stack = [(start, [start])]
    closed_set = set()
    trace = []
    nodes_expanded = 0
    
    while stack:
        current, path = stack.pop()
        
        trace.append({
            "current_node": current,
            "open_set": [{"node": n, "path": p} for n, p in stack],
            "closed_set": list(closed_set),
            "explanation": f"Popping {current} from the top of the stack."
        })
        
        if current == goal:
            return {"path": path, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}
            
        if current not in closed_set:
            closed_set.add(current)
            nodes_expanded += 1
            neighbors = list(graph.get(current, {}).keys())
            for neighbor in reversed(neighbors):
                if neighbor not in closed_set:
                    stack.append((neighbor, path + [neighbor]))
                    
    return {"path": None, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}

def run_ucs(graph, start, goal):
    start_time = time.time()
    pq = [(0, start, [start])] # cost, current_node, path
    closed_set = set()
    trace = []
    nodes_expanded = 0
    
    while pq:
        cost, current, path = heapq.heappop(pq)
        
        trace.append({
            "current_node": current,
            "open_set": [{"node": n, "path": p, "cost": c} for c, n, p in pq],
            "closed_set": list(closed_set),
            "explanation": f"Selected {current} with lowest accumulated cost g(n) = {cost}."
        })
        
        if current == goal:
            return {"path": path, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}
            
        if current not in closed_set:
            closed_set.add(current)
            nodes_expanded += 1
            for neighbor, weight in graph.get(current, {}).items():
                if neighbor not in closed_set:
                    heapq.heappush(pq, (cost + weight, neighbor, path + [neighbor]))
                    
    return {"path": None, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}

def run_gbfs(graph, start, goal, heuristics):
    start_time = time.time()
    pq = [(heuristics.get(start, 0), start, [start])] # h_cost, current_node, path
    closed_set = set()
    trace = []
    nodes_expanded = 0
    
    while pq:
        h_cost, current, path = heapq.heappop(pq)
        
        trace.append({
            "current_node": current,
            "open_set": [{"node": n, "path": p, "h_cost": hc} for hc, n, p in pq],
            "closed_set": list(closed_set),
            "explanation": f"Selected {current} with lowest heuristic cost h(n) = {h_cost}."
        })
        
        if current == goal:
            return {"path": path, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}
            
        if current not in closed_set:
            closed_set.add(current)
            nodes_expanded += 1
            for neighbor in graph.get(current, {}):
                if neighbor not in closed_set:
                    heapq.heappush(pq, (heuristics.get(neighbor, 0), neighbor, path + [neighbor]))
                    
    return {"path": None, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}

def run_astar(graph, start, goal, heuristics):
    start_time = time.time()
    # To handle ties properly without comparing string paths, we can add a tie-breaker counter
    # but since python heapq compares tuples element by element, we'll just push f_cost, g_cost, node, path
    pq = [(heuristics.get(start, 0), 0, start, [start])] # f_cost, g_cost, current_node, path
    closed_set = set()
    trace = []
    nodes_expanded = 0
    
    while pq:
        f_cost, g_cost, current, path = heapq.heappop(pq)
        
        trace.append({
            "current_node": current,
            "open_set": [{"node": n, "path": p, "f_cost": f, "g_cost": g} for f, g, n, p in pq],
            "closed_set": list(closed_set),
            "explanation": f"Selected {current} with lowest f(n) = {f_cost} (g(n) = {g_cost} + h(n) = {heuristics.get(current, 0)})."
        })
        
        if current == goal:
            return {"path": path, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}
            
        if current not in closed_set:
            closed_set.add(current)
            nodes_expanded += 1
            for neighbor, weight in graph.get(current, {}).items():
                if neighbor not in closed_set:
                    new_g_cost = g_cost + weight
                    new_f_cost = new_g_cost + heuristics.get(neighbor, 0)
                    heapq.heappush(pq, (new_f_cost, new_g_cost, neighbor, path + [neighbor]))
                    
    return {"path": None, "time": time.time() - start_time, "nodes_expanded": nodes_expanded, "trace": trace}

def run_algorithm(algo_name, graph, start, goal, heuristics=None):
    if heuristics is None:
        heuristics = {}
        
    if algo_name == 'BFS':
        return run_bfs(graph, start, goal)
    elif algo_name == 'DFS':
        return run_dfs(graph, start, goal)
    elif algo_name == 'UCS':
        return run_ucs(graph, start, goal)
    elif algo_name == 'GBFS':
        return run_gbfs(graph, start, goal, heuristics)
    elif algo_name == 'A*':
        return run_astar(graph, start, goal, heuristics)
    else:
        raise ValueError(f"Unknown algorithm {algo_name}")
