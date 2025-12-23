const API_BASE_URL = 'http://localhost:8080/api';

document.addEventListener('DOMContentLoaded', () => {
    fetchCategories();
    setupSearch();
});

async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        renderTree(data);
        // Select root by default
        selectCategory(data);
    } catch (error) {
        console.error('Error fetching categories:', error);
        document.getElementById('categoryTree').innerHTML = '<div class="error">Failed to load categories. Is the backend running?</div>';
    }
}

function renderTree(rootNode) {
    const treeContainer = document.getElementById('categoryTree');
    treeContainer.innerHTML = ''; // Clear loading state
    treeContainer.appendChild(createNodeElement(rootNode));
}

function createNodeElement(node) {
    const nodeWrapper = document.createElement('div');
    nodeWrapper.className = 'tree-node';
    nodeWrapper.dataset.id = node.id;

    // Node Content (Icon + Name + Count)
    const content = document.createElement('div');
    content.className = 'node-content';

    // Toggle Icon
    const hasChildren = node.children && node.children.length > 0;
    const toggleIcon = document.createElement('i');
    toggleIcon.className = hasChildren ? 'ri-arrow-right-s-line toggle-icon' : 'ri-checkbox-blank-circle-fill toggle-icon';
    if (!hasChildren) {
        toggleIcon.style.fontSize = '0.5rem';
        toggleIcon.style.opacity = '0.5';
    }
    content.appendChild(toggleIcon);

    // Name
    const nameSpan = document.createElement('span');
    nameSpan.className = 'node-name';
    nameSpan.textContent = node.name;
    content.appendChild(nameSpan);

    // Click Event for Expansion/Selection
    content.addEventListener('click', (e) => {
        e.stopPropagation();

        // Accordion Logic: Collapse siblings if expanding
        if (hasChildren) {
            const childrenContainer = nodeWrapper.querySelector('.children-container');
            const isExpanding = !childrenContainer.classList.contains('visible');

            if (isExpanding) {
                // Collapse all siblings
                const siblings = nodeWrapper.parentElement.children;
                for (let sibling of siblings) {
                    if (sibling !== nodeWrapper && sibling.classList.contains('tree-node')) {
                        const siblingContainer = sibling.querySelector('.children-container');
                        const siblingIcon = sibling.querySelector('.toggle-icon');
                        if (siblingContainer && siblingContainer.classList.contains('visible')) {
                            siblingContainer.classList.remove('visible');
                            if (siblingIcon) siblingIcon.classList.remove('expanded');
                        }
                    }
                }
            }

            // Toggle current
            childrenContainer.classList.toggle('visible');
            toggleIcon.classList.toggle('expanded');
        }

        selectCategory(node);
    });

    nodeWrapper.appendChild(content);

    // Children Container
    if (hasChildren) {
        const childrenContainer = document.createElement('div');
        childrenContainer.className = 'children-container';

        node.children.forEach(child => {
            childrenContainer.appendChild(createNodeElement(child));
        });

        nodeWrapper.appendChild(childrenContainer);
    }

    return nodeWrapper;
}

async function selectCategory(node) {
    currentSelectedNode = node;
    // Update Details Panel (Main View)
    const detailsPanel = document.getElementById('categoryDetails');

    // Generate Subcategories Grid HTML
    let subcategoriesHtml = '';
    if (node.children && node.children.length > 0) {
        subcategoriesHtml = `
            <div class="subcategory-grid">
                ${node.children.map(child => `
                    <div class="subcategory-card" onclick="triggerCategoryClick('${child.id}')">
                        <div class="card-icon"><i class="ri-price-tag-3-line"></i></div>
                        <div class="card-info">
                            <h5>${child.name}</h5>
                            <span>${child.subTreeCount} items</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        // Show "Products" placeholder for leaf nodes
        subcategoriesHtml = `
            <div class="products-list">
                ${[1, 2, 3].map(i => `
                <div class="product-item" onclick="showProductDetails('Premium ${node.name} Item ${i}', ${99.99 + (i * 50)})">
                    <div class="product-img"></div>
                    <div class="product-details">
                        <h5>Premium ${node.name} Item ${i}</h5>
                        <p>$${99.99 + (i * 50)}</p>
                    </div>
                </div>
                `).join('')}
            </div>
        `;
    }

    detailsPanel.innerHTML = `
        <div class="details-header">
            <div>
                <h2>${node.name}</h2>
                <p class="details-subtitle">Category ID: ${node.id}</p>
            </div>
            <div class="details-stats">
                <div class="stat-box">
                    <span class="stat-value">${node.itemCount}</span>
                    <span class="stat-label">Direct Items</span>
                </div>
                <div class="stat-box">
                    <span class="stat-value">${node.subTreeCount}</span>
                    <span class="stat-label">Total Items</span>
                </div>
            </div>
        </div>
        
        <div class="details-content">
            <h3>${node.children && node.children.length > 0 ? 'Subcategories' : 'Products'}</h3>
            ${subcategoriesHtml}
        </div>
    `;

    // Fetch and Update Breadcrumb
    try {
        const response = await fetch(`${API_BASE_URL}/breadcrumb/${node.id}`);
        const breadcrumbPath = await response.json();
        updateBreadcrumb(breadcrumbPath);
    } catch (error) {
        console.error('Error fetching breadcrumb:', error);
    }
}

let currentSelectedNode = null;

function showProductDetails(name, price) {
    const detailsPanel = document.getElementById('categoryDetails');
    detailsPanel.innerHTML = `
        <div class="product-details-view">
            <button class="back-btn" onclick="selectCategory(currentSelectedNode)">
                <i class="ri-arrow-left-line"></i> Back to Category
            </button>
            
            <div class="product-full-info">
                <div class="product-large-img"></div>
                <div class="product-text">
                    <h2>${name}</h2>
                    <p class="product-price">$${price.toFixed(2)}</p>
                    <p class="product-desc">
                        This is a premium quality <strong>${name}</strong>. 
                        It features state-of-the-art technology and design, ensuring the best experience for our customers.
                        <br><br>
                        <ul>
                            <li>High durability</li>
                            <li>Premium finish</li>
                            <li>1 year warranty</li>
                        </ul>
                    </p>
                    
                    <div class="action-buttons">
                        <button class="btn-buy">Buy Now</button>
                        <button class="btn-cart">Add to Cart</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Helper to trigger click from main view cards
function triggerCategoryClick(id) {
    const treeNode = document.querySelector(`.tree-node[data-id="${id}"] > .node-content`);
    if (treeNode) {
        treeNode.click();
        // Scroll to it
        treeNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function updateBreadcrumb(path) {
    const breadcrumbContainer = document.getElementById('breadcrumb');
    breadcrumbContainer.innerHTML = path.map(item => `<span class="breadcrumb-item">${item}</span>`).join('');
}

function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    let debounceTimer;

    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            const query = e.target.value.trim();
            if (query.length > 0) {
                performSearch(query);
            } else {
                fetchCategories(); // Reset to full tree
            }
        }, 300);
    });
}

async function performSearch(query) {
    try {
        const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);
        const results = await response.json();
        renderSearchResults(results);
    } catch (error) {
        console.error('Error searching:', error);
    }
}

function renderSearchResults(results) {
    const treeContainer = document.getElementById('categoryTree');
    treeContainer.innerHTML = '';

    if (results.length === 0) {
        treeContainer.innerHTML = '<div class="no-results">No categories found matching your search.</div>';
        return;
    }

    const list = document.createElement('div');
    list.className = 'search-results';

    results.forEach(node => {
        const item = document.createElement('div');
        item.className = 'node-content';
        item.innerHTML = `
            <i class="ri-search-line" style="margin-right: 0.5rem; color: var(--secondary-color);"></i>
            <span class="node-name">${node.name}</span>
            <span class="item-count">${node.itemCount}</span>
        `;
        item.addEventListener('click', () => selectCategory(node));
        list.appendChild(item);
    });

    treeContainer.appendChild(list);
}
