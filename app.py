from flask import Flask, render_template, request, jsonify
import networkx as nx

app = Flask(__name__)

# In-memory graph to store concepts and relationships
concept_graph = nx.DiGraph()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add_concept', methods=['POST'])
def add_concept():
    data = request.get_json()
    concept = data.get('concept')
    if concept and concept not in concept_graph:
        concept_graph.add_node(concept)
        return jsonify({'success': True, 'message': f'Concept \'{concept}\' added.'})
    elif concept in concept_graph:
        return jsonify({'success': False, 'message': f'Concept \'{concept}\' already exists.'})
    else:
        return jsonify({'success': False, 'message': 'Concept cannot be empty.'})

@app.route('/add_relationship', methods=['POST'])
def add_relationship():
    data = request.get_json()
    source = data.get('source')
    target = data.get('target')
    relationship_type = data.get('type', 'related_to')

    if source and target and source in concept_graph and target in concept_graph:
        concept_graph.add_edge(source, target, type=relationship_type)
        return jsonify({'success': True, 'message': f'Relationship \'{relationship_type}\' from \'{source}\' to \'{target}\' added.'})
    else:
        return jsonify({'success': False, 'message': 'Invalid source, target, or relationship type.'})

@app.route('/get_graph_data')
def get_graph_data():
    nodes = [{'id': node, 'label': node} for node in concept_graph.nodes()]
    edges = [{'from': u, 'to': v, 'label': d.get('type', 'related_to')} for u, v, d in concept_graph.edges(data=True)]
    return jsonify({'nodes': nodes, 'edges': edges})

@app.route('/search_concept', methods=['GET'])
def search_concept():
    query = request.args.get('q')
    if not query:
        return jsonify({'results': []})
    
    results = []
    for node in concept_graph.nodes():
        if query.lower() in node.lower():
            results.append({'id': node, 'label': node})
    
    return jsonify({'results': results})

if __name__ == '__main__':
    app.run(debug=True)
