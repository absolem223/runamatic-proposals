let currentConfig = {
    plans: [],
    advisors: [],
    contacts: []
};

let editingPlanId = null;

async function init() {
    const config = await window.electronAPI.getConfig();
    if (config) {
        currentConfig = config;
        renderPlans();
        renderAdvisors();
        renderContacts();
        if (config.gemini_api_key) {
            document.getElementById('gemini-api-key').value = config.gemini_api_key;
        }
    }
}

function showTab(tabId) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    const selectedTab = document.querySelector(`.tab[onclick="showTab('${tabId}')"]`);
    selectedTab.classList.add('active');
    document.getElementById(`tab-${tabId}`).classList.add('active');
}

function renderPlans() {
    const container = document.getElementById('plan-list-container');
    container.innerHTML = currentConfig.plans.map(plan => `
        <div class="list-item">
            <span style="font-weight: 600;">${plan.name}</span>
            <div style="display: flex; gap: 0.5rem;">
                <button class="btn btn-secondary btn-sm" onclick="editPlan('${plan.id}')">Editar</button>
                <button class="btn btn-sm" style="background: rgba(220, 38, 38, 0.2); color: #ef4444;" onclick="deletePlan('${plan.id}')">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function editPlan(planId) {
    const plan = currentConfig.plans.find(p => p.id === planId);
    if (!plan) return;

    editingPlanId = planId;
    document.getElementById('edit-plan-name').value = plan.name;
    document.getElementById('edit-plan-desc').value = plan.mainDesc;
    
    renderItemList('edit-plan-details', plan.details);
    renderItemList('edit-plan-features', plan.features);
    
    document.getElementById('plan-editor').style.display = 'block';
    document.getElementById('plan-list-container').style.display = 'none';
}

function renderItemList(containerId, items) {
    const container = document.getElementById(containerId);
    container.innerHTML = items.map((item, index) => `
        <div class="item-row" data-index="${index}">
            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="updateItemCheck('${containerId}', ${index}, this.checked)">
            <input type="text" value="${item.text}" style="background: transparent; border-bottom: 1px solid var(--glass-border);" onchange="updateItemText('${containerId}', ${index}, this.value)">
            <button class="btn btn-sm" style="padding: 0.2rem 0.5rem; background: transparent; color: #ef4444;" onclick="removeItemFromList('${containerId}', ${index})">✕</button>
        </div>
    `).join('');
}

function addItemToList(containerId) {
    const plan = currentConfig.plans.find(p => p.id === editingPlanId);
    const listKey = containerId === 'edit-plan-details' ? 'details' : 'features';
    plan[listKey].push({ text: 'Nuevo item', checked: true });
    renderItemList(containerId, plan[listKey]);
}

function updateItemCheck(containerId, index, checked) {
    const plan = currentConfig.plans.find(p => p.id === editingPlanId);
    const listKey = containerId === 'edit-plan-details' ? 'details' : 'features';
    plan[listKey][index].checked = checked;
}

function updateItemText(containerId, index, text) {
    const plan = currentConfig.plans.find(p => p.id === editingPlanId);
    const listKey = containerId === 'edit-plan-details' ? 'details' : 'features';
    plan[listKey][index].text = text;
}

function removeItemFromList(containerId, index) {
    const plan = currentConfig.plans.find(p => p.id === editingPlanId);
    const listKey = containerId === 'edit-plan-details' ? 'details' : 'features';
    plan[listKey].splice(index, 1);
    renderItemList(containerId, plan[listKey]);
}

function addNewPlan() {
    const newId = 'plan-' + Date.now();
    currentConfig.plans.push({
        id: newId,
        name: 'Nuevo Plan',
        mainDesc: 'Descripción del plan...',
        details: [],
        features: []
    });
    renderPlans();
    editPlan(newId);
}

function savePlanChanges() {
    const plan = currentConfig.plans.find(p => p.id === editingPlanId);
    plan.name = document.getElementById('edit-plan-name').value;
    plan.mainDesc = document.getElementById('edit-plan-desc').value;
    
    cancelPlanEdit();
    renderPlans();
}

function cancelPlanEdit() {
    document.getElementById('plan-editor').style.display = 'none';
    document.getElementById('plan-list-container').style.display = 'block';
    editingPlanId = null;
}

function deletePlan(planId) {
    if (confirm('¿Eliminar este plan?')) {
        currentConfig.plans = currentConfig.plans.filter(p => p.id !== planId);
        renderPlans();
    }
}

// Advisors Logic
function renderAdvisors() {
    const container = document.getElementById('advisor-list-container');
    container.innerHTML = currentConfig.advisors.map((adv, index) => `
        <div class="list-item">
            <span>${adv}</span>
            <button class="btn btn-sm" style="background: transparent; color: #ef4444;" onclick="deleteAdvisor(${index})">Eliminar</button>
        </div>
    `).join('');
}

function addNewAdvisor() {
    const input = document.getElementById('new-advisor');
    if (input.value) {
        currentConfig.advisors.push(input.value);
        input.value = '';
        renderAdvisors();
    }
}

function deleteAdvisor(index) {
    currentConfig.advisors.splice(index, 1);
    renderAdvisors();
}

// Contacts Logic
function renderContacts() {
    const container = document.getElementById('contact-list-container');
    container.innerHTML = currentConfig.contacts.map((contact, index) => `
        <div class="list-item">
            <span>${contact}</span>
            <button class="btn btn-sm" style="background: transparent; color: #ef4444;" onclick="deleteContact(${index})">Eliminar</button>
        </div>
    `).join('');
}

function addNewContact() {
    const input = document.getElementById('new-contact');
    if (input.value) {
        currentConfig.contacts.push(input.value);
        input.value = '';
        renderContacts();
    }
}

function deleteContact(index) {
    currentConfig.contacts.splice(index, 1);
    renderContacts();
}

async function saveAll() {
    currentConfig.gemini_api_key = document.getElementById('gemini-api-key').value;
    await window.electronAPI.saveConfig(currentConfig);
    window.close();
}

init();
