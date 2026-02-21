// ============================================
// Sidebar — Dynamic Hierarchical Tree Navigation
// Reads structure from BusinessData.sidebarTree
// ============================================

const SidebarModule = (() => {
    let activeItemId = null;
    let expandedNodes = new Set(['biz-1']);

    function getTree() {
        const tree = BusinessData.sidebarTree;
        return (tree && tree.length > 0) ? tree : [];
    }

    function render() {
        const nav = document.getElementById('sidebar-nav');
        if (!nav) return;
        nav.innerHTML = '';

        const tree = getTree();

        // Add Survival Status badge if data exists
        if (BusinessData.hasProfile()) {
            const metrics = BusinessData.getSurvivalMetrics();
            const result = SurvivalEngine.calculate(metrics);
            const statusDiv = document.createElement('div');
            statusDiv.style.margin = '0 16px 16px';
            statusDiv.innerHTML = `
                <div class="sidebar-status" onclick="App.navigateTo('survival')" style="cursor:pointer; background:rgba(255,255,255,0.03); border:1px solid var(--border-color); border-radius:var(--radius-md); padding:10px; display:flex; align-items:center; gap:10px;">
                    <div style="width:8px; height:8px; border-radius:50%; background:${result.grade.color}; box-shadow: 0 0 10px ${result.grade.color};"></div>
                    <div>
                        <div style="font-size:10px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Survival: ${result.grade.letter}</div>
                        <div style="font-size:12px; font-weight:600; color:var(--text-primary);">${result.grade.label}</div>
                    </div>
                </div>
            `;
            nav.appendChild(statusDiv);
        }

        tree.forEach(biz => {
            nav.appendChild(renderBusiness(biz));
        });

        // Add business button
        const addBtn = document.createElement('button');
        addBtn.className = 'sidebar-add-btn';
        addBtn.innerHTML = '<span>＋</span> Add Business';
        addBtn.addEventListener('click', () => addBusiness());
        nav.appendChild(addBtn);

        // Sidebar Footer - Reset Demo
        const footer = document.querySelector('.sidebar-footer');
        if (footer) {
            footer.innerHTML = `
                <div class="sidebar-upgrade" onclick="SidebarModule.resetDemo()" style="cursor:pointer; background: var(--bg-card-hover); border: 1px solid var(--border-color);">
                  <h4>↻ Reset Demo</h4>
                  <p style="margin-top:4px; font-size:10px; opacity:0.7;">Clear data & start over</p>
                </div>
             `;
        }
    }

    function renderBusiness(biz) {
        const section = document.createElement('div');
        section.className = 'tree-section';

        const item = createTreeItem(biz.id, biz.icon, biz.name, biz.children && biz.children.length > 0, false);
        section.appendChild(item);

        if (biz.children && biz.children.length > 0) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'tree-children' + (expandedNodes.has(biz.id) ? ' expanded' : '');
            childrenContainer.id = `children-${biz.id}`;

            biz.children.forEach(child => {
                childrenContainer.appendChild(renderNode(child, 1));
            });

            section.appendChild(childrenContainer);
        }

        return section;
    }

    function renderNode(node, depth) {
        const wrapper = document.createElement('div');
        wrapper.className = 'tree-section';
        const hasChildren = node.children && node.children.length > 0;

        const item = createTreeItem(node.id, node.icon, node.name, hasChildren, true, node.template, node.section);
        wrapper.appendChild(item);

        if (hasChildren) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'tree-children' + (expandedNodes.has(node.id) ? ' expanded' : '');
            childrenContainer.id = `children-${node.id}`;

            node.children.forEach(child => {
                childrenContainer.appendChild(renderNode(child, depth + 1));
            });

            wrapper.appendChild(childrenContainer);
        }

        return wrapper;
    }

    function createTreeItem(id, icon, label, hasChildren, isNavigable = false, template = null, section = null) {
        const item = document.createElement('div');
        item.className = 'tree-item' + (activeItemId === id ? ' active' : '');
        item.dataset.id = id;

        let iconHtml = icon ? `<span class="icon">${icon}</span>` : '';
        item.innerHTML = `
            ${iconHtml}
            <span class="label">${label}</span>
            ${hasChildren ? `<span class="chevron ${expandedNodes.has(id) ? 'expanded' : ''}">▶</span>` : ''}
        `;

        item.addEventListener('click', (e) => {
            e.stopPropagation();

            if (hasChildren) {
                toggleExpand(id);
            }

            if (isNavigable && template) {
                setActive(id);
                window.dispatchEvent(new CustomEvent('navigate', {
                    detail: { template: template, section: section }
                }));
            } else if (isNavigable && section) {
                // Leaf item — find parent template
                const parent = findParentTemplate(id);
                if (parent) {
                    setActive(id);
                    window.dispatchEvent(new CustomEvent('navigate', {
                        detail: { template: parent.template, section: section }
                    }));
                }
            }
        });

        return item;
    }

    function toggleExpand(id) {
        if (expandedNodes.has(id)) {
            expandedNodes.delete(id);
        } else {
            expandedNodes.add(id);
        }
        render();
    }

    function setActive(id) {
        activeItemId = id;
        render();
    }

    function findParentTemplate(childId) {
        const tree = getTree();
        function search(nodes) {
            for (const node of nodes) {
                if (node.children) {
                    for (const ch of node.children) {
                        if (ch.id === childId && node.template) return node;
                        if (ch.children) {
                            const found = search([ch]);
                            if (found) return found;
                        }
                    }
                }
            }
            return null;
        }
        for (const biz of tree) {
            const found = search(biz.children || []);
            if (found) return found;
        }
        return null;
    }

    function addBusiness() {
        // Reset and show onboarding for a new business
        // For now, placeholder
        alert('Multi-business support coming soon! Use the onboarding to set up your first business.');
    }

    function init() {
        const tree = getTree();
        if (tree.length > 0) {
            // Set defaults
            expandedNodes.add('biz-1');
            expandedNodes.add('income-statement');
            activeItemId = 'income-statement';
            render();
        }

        // Add reset handler globally
        window.SidebarModule = SidebarModule;
    }

    function resetDemo() {
        if (confirm('Start fresh? This will delete all current business data.')) {
            localStorage.clear();
            location.reload();
        }
    }

    return { init, render, setActive, resetDemo };
})();
