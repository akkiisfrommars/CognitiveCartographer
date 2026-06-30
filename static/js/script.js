document.addEventListener('DOMContentLoaded', () => {
    const conceptInput = document.getElementById('conceptInput');
    const addConceptBtn = document.getElementById('addConceptBtn');
    const sourceInput = document.getElementById('sourceInput');
    const targetInput = document.getElementById('targetInput');
    const relationshipTypeInput = document.getElementById('relationshipTypeInput');
    const addRelationshipBtn = document.getElementById('addRelationshipBtn');
    const searchInput = document.getElementById('searchInput');
    const searchResultsDiv = document.getElementById('searchResults');
    const graphContainer = document.getElementById('graphContainer');

    // Initialize Cytoscape.js for graph visualization
    const cy = cytoscape({
        container: graphContainer,
        elements: [],
        style: [
            {
                selector: 'node',
                style: {
                    'background-color': '#666',
                    'label': 'data(label)'
                }
            },
            {
                selector: 'edge',
                style: {
                    'width': 3,
                    'line-color': '#ccc',
                    'target-arrow-color': '#ccc',
                    'target-arrow-shape': 'triangle',
                    'label': 'data(label)'
                }
            }
        ],
        layout: {
            name: 'grid'
        }
    });

    // Function to fetch and render graph data
    function renderGraph() {
        fetch('/get_graph_data')
            .then(response => response.json())
            .then(data => {
                const elements = [];
                data.nodes.forEach(node => elements.push({ data: node }));
                data.edges.forEach(edge => elements.push({ data: edge }));
                cy.elements().remove(); // Clear previous elements
                cy.add(elements);
                cy.layout({ name: 'cose' }).run(); // Apply a layout
            })
            .catch(error => console.error('Error fetching graph data:', error));
    }

    // Function to add a concept
    addConceptBtn.addEventListener('click', () => {
        const concept = conceptInput.value.trim();
        if (concept) {
            fetch('/add_concept', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ concept: concept })
            })
            .then(response => response.json())
            .then(data => {
                alert(data.message);
                conceptInput.value = '';
                renderGraph(); // Re-render graph after adding
                updateInputOptions(); // Update input options for relationships
            })
            .catch(error => console.error('Error adding concept:', error));
        } else {
            alert('Concept cannot be empty.');
        }
    });

    // Function to add a relationship
    addRelationshipBtn.addEventListener('click', () => {
        const source = sourceInput.value.trim();
        const target = targetInput.value.trim();
        const type = relationshipTypeInput.value.trim() || 'related_to';

        if (source && target) {
            fetch('/add_relationship', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ source: source, target: target, type: type })
            })
            .then(response => response.json())
            .then(data => {
                alert(data.message);
                sourceInput.value = '';
                targetInput.value = '';
                relationshipTypeInput.value = '';
                renderGraph(); // Re-render graph after adding
            })
            .catch(error => console.error('Error adding relationship:', error));
        } else {
            alert('Source and target concepts are required.');
        }
    });

    // Function to search for concepts
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim();
        if (query.length < 2) {
            searchResultsDiv.innerHTML = '';
            return;
        }

        fetch(`/search_concept?q=${encodeURIComponent(query)}`)
            .then(response => response.json())
            .then(data => {
                searchResultsDiv.innerHTML = '';
                if (data.results.length > 0) {
                    const ul = document.createElement('ul');
                    data.results.forEach(result => {
                        const li = document.createElement('li');
                        li.textContent = result.label;
                        li.style.cursor = 'pointer';
                        li.onclick = () => {
                            // Option to add to source or target input
                            // For simplicity, let's just log it or add to a temporary field
                            console.log('Selected:', result.label);
                            // Example: populate source input
                            sourceInput.value = result.label;
                            searchResultsDiv.innerHTML = '';
                        };
                        ul.appendChild(li);
                    });
                    searchResultsDiv.appendChild(ul);
                }
            })
            .catch(error => console.error('Error searching concept:', error));
    });

    // Function to update the options in the relationship input fields
    function updateInputOptions() {
        fetch('/get_graph_data')
            .then(response => response.json())
            .then(data => {
                const nodes = data.nodes.map(node => node.id);
                
                // Clear existing options
                sourceInput.innerHTML = '<option value="">-- Select Source --</option>';
                targetInput.innerHTML = '<option value="">-- Select Target --</option>';

                // Add new options
                nodes.forEach(node => {
                    const option1 = document.createElement('option');
                    option1.value = node;
                    option1.textContent = node;
                    sourceInput.appendChild(option1);

                    const option2 = document.createElement('option');
                    option2.value = node;
                    option2.textContent = node;
                    targetInput.appendChild(option2);
                });
            })
            .catch(error => console.error('Error updating input options:', error));
    }

    // Initial render and update
    renderGraph();
    updateInputOptions();
});
