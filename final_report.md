# Smart Algorithm Analyzer

**Team Members:**
- Prajwal Kamatam
- V Sai Sahith

---

## 1. Problem Statement
In academic and practical environments, students and developers often struggle to conceptualize the internal, step-by-step mechanisms of classical Artificial Intelligence search algorithms. While the theoretical properties—such as optimality, completeness, and time/space complexity—are rigorously taught, visualizing the actual decision-making process remains highly abstract. 

Understanding how the "frontier" (open set) expands, why a specific node is chosen over another, and how heuristic functions influence the direction of the search are concepts that are difficult to grasp without interactive, visual tools. This project addresses this critical educational gap by providing a visual, data-driven platform. The goal is to make these abstract algorithmic concepts concrete by allowing users to interactively trace, compare, and analyze the performance of various pathfinding algorithms in real-time.

---

## 2. Methodology
The project was developed using a modern, decoupled client-server architecture to ensure high performance, responsiveness, and clear separation of concerns.

### 2.1 Architecture Overview
- **Frontend (Client Layer):** Developed using React.js and Vite. Tailwind CSS was utilized to build a clean, responsive, and interactive user interface. Recharts was integrated to render dynamic data visualizations, allowing for direct visual comparison of algorithmic performance.
- **Backend (API & Logic Layer):** A Python Flask server provides a robust RESTful API. The backend handles all the heavy computational lifting, ensuring the UI remains responsive.

### 2.2 Algorithm Implementation
Five fundamental search strategies were implemented in Python:
1. **Breadth-First Search (BFS):** Utilizes a FIFO queue to explore nodes level by level.
2. **Depth-First Search (DFS):** Utilizes a LIFO stack to explore as deep as possible before backtracking.
3. **Uniform Cost Search (UCS):** Utilizes a priority queue to always expand the node with the lowest cumulative path cost ($g$).
4. **Greedy Best-First Search (GBFS):** Utilizes a priority queue based solely on a heuristic estimate to the goal ($h$).
5. **A* Search:** Combines UCS and GBFS by using a priority queue based on the total estimated cost ($f = g + h$).

**Explainability Instrumentation:**
Instead of merely calculating the final path, each algorithm was heavily instrumented. During execution, the algorithms record a "snapshot" at every decision point. This snapshot captures:
- The current node being explored.
- The exact state of the open set (frontier) and closed set (explored nodes).
- The computed costs ($g$, $h$, $f$) for nodes in the frontier.
- A textual reasoning string explaining *why* the algorithm made its specific choice at that step.

### 2.3 User Interaction Flow
The user selects a predefined graph, sets a start node and a goal node, and toggles which algorithms to compare. Upon execution, the frontend sends a payload to the backend. The backend executes the selected algorithms simultaneously, collects the performance metrics (time taken, nodes expanded) and the execution traces, and returns a comprehensive JSON response for the dashboard to visualize.

---

## 3. Experiment and Result

### 3.1 Experimental Setup
To validate the system, the algorithms were tested on a predefined "Simple Graph" structure containing varying path costs and heuristic values. The experiment measured three primary metrics across all five algorithms simultaneously:
1. **Execution Time:** Measured in milliseconds using Python's high-resolution performance counters.
2. **Space/Exploration Complexity:** Measured by the total number of nodes expanded (moved to the closed set).
3. **Optimality:** Verified by the length and total cost of the final path returned.

### 3.2 Results and Observations

| Algorithm | Nodes Expanded | Optimal Path Found? | Search Behavior |
| :--- | :--- | :--- | :--- |
| **A* Search** | **Low** | **Yes** | Highly directed search; efficiently ignored high-cost and distant nodes. |
| **UCS** | High | **Yes** | Explored radially in all directions; found the optimal path but wasted time on dead ends. |
| **GBFS** | **Low** | No | Rushed toward the goal based on heuristics but got caught by a local sub-optimal path. |
| **BFS** | Medium | No (in weighted) | Explored shallowly; failed to account for edge weights, resulting in a sub-optimal path. |
| **DFS** | Medium | No | Dove deep into the graph quickly; found a valid but highly inefficient path. |

**Performance Analysis:**
- **A* Search** consistently demonstrated the best balance of efficiency and optimality. It found the optimal path while expanding significantly fewer nodes than Uniform Cost Search (UCS), demonstrating the massive efficiency gains provided by an accurate heuristic-guided search.
- **Breadth-First Search (BFS)** found paths efficiently in terms of unweighted depth but failed to find optimal routes in weighted scenarios. 
- **Depth-First Search (DFS)** exhibited the fastest raw execution times but consistently yielded the least optimal paths, as it blindly followed branches to their conclusion without considering path costs.

**Explainability Success:**
The step-by-step Execution Trace interface successfully visualized the internal reasoning of each algorithm. By interacting with the trace playback, users could clearly observe how heuristic costs ($h$-values) influence the frontier in A* and Greedy Search, actively pulling the search direction toward the goal. This was a stark visual contrast to the uniform, "blind" expansion patterns of UCS and BFS.

### 3.3 Conclusion
The tool successfully provides an intuitive, side-by-side comparison of AI search algorithms. By combining rapid performance profiling with deep, step-by-step explainability, the Smart Algorithm Analyzer successfully fulfills its objective as an interactive educational platform, proving that visual state-tracing is highly effective for algorithmic comprehension.
