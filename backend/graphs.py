simple_graph = {
    'S': {'A': 1, 'B': 4},
    'A': {'S': 1, 'B': 2, 'C': 5, 'G': 12},
    'B': {'S': 4, 'A': 2, 'C': 2},
    'C': {'A': 5, 'B': 2, 'G': 3},
    'G': {'A': 12, 'C': 3}
}

simple_heuristics_to_g = {
    'S': 7, 'A': 6, 'B': 4, 'C': 2, 'G': 0
}

PREDEFINED_GRAPHS = {
    'simple': {
        'name': 'Simple Graph',
        'graph': simple_graph,
        'heuristics': {'G': simple_heuristics_to_g},
        'default_start': 'S',
        'default_goal': 'G'
    }
}

