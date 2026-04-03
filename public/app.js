// Constants
const apiBase = '/api/index.php/';
const dataList    = document.getElementById('data-list');
const crudForm    = document.getElementById('crud-form');
const formFields  = document.getElementById('form-fields');
const titleEl     = document.getElementById('current-table-title');
const formTitle   = document.getElementById('form-title');
const formContainer = document.getElementById('form-container');
const methodBadge = document.getElementById('method-badge');
const submitBtn   = document.getElementById('submit-btn');
const tableTabs   = document.getElementById('table-tabs');

// Table structure configuration
const tableConfigs = {
    users:      { fields: ['name', 'email'],                                          label: 'Users',      description: 'name, email' },
    categories: { fields: ['name'],                                                   label: 'Categories', description: 'name' },
    priorities: { fields: ['level'],                                                  label: 'Priorities', description: 'level' },
    tasks:      { fields: ['title', 'description', 'user_id', 'category_id', 'priority_id'], label: 'Tasks', description: '5 campos' }
};

let currentTable = 'users';
let currentId    = null;

// ── Notificación flotante ──────────────────────────────────────────────────────
function showNotification(message, type = 'success') {
    const notif = document.getElementById('notification');
    notif.textContent = message;
    notif.className   = type;
    notif.style.display  = 'block';
    notif.style.opacity  = '1';
    clearTimeout(notif._timer);
    notif._timer = setTimeout(() => {
        notif.style.opacity = '0';
        setTimeout(() => { notif.style.display = 'none'; }, 300);
    }, 3000);
}

// ── Tabs de tabla ──────────────────────────────────────────────────────────────
function renderTabs() {
    tableTabs.innerHTML = '';
    Object.entries(tableConfigs).forEach(([key, config]) => {
        const btn = document.createElement('button');
        btn.className = 'tab-btn' + (key === currentTable ? ' active' : '');
        btn.textContent = config.label;
        btn.onclick = () => {
            currentTable = key;
            resetForm();
            renderTabs();
            fetchData();
        };
        tableTabs.appendChild(btn);
    });
}

// ── Inicialización ─────────────────────────────────────────────────────────────
function init() {
    renderTabs();
    crudForm.onsubmit = handleFormSubmit;
    fetchData();
}

// ── Fetch y render de datos (GET all) ─────────────────────────────────────────
async function fetchData() {
    titleEl.textContent = tableConfigs[currentTable].label;
    dataList.innerHTML  = '<p aria-busy="true">Consultando API via GET...</p>';

    try {
        const res  = await fetch(apiBase + currentTable);
        const data = await res.json();
        renderTable(data, currentTable);
        renderForm(currentTable);
    } catch (error) {
        dataList.innerHTML = `<p class="error-msg">Error: ${error.message}</p>`;
    }
}

// ── Render tabla dinámica ──────────────────────────────────────────────────────
function renderTable(data, table) {
    if (!data || data.length === 0 || data.error) {
        dataList.innerHTML = `<p>${data.error || 'No hay registros.'}</p>`;
        return;
    }

    const keys = Object.keys(data[0]);

    const tableEl = document.createElement('table');

    // Cabecera
    const thead     = document.createElement('thead');
    const headerRow = document.createElement('tr');
    keys.forEach(key => {
        const th = document.createElement('th');
        th.textContent = key.toUpperCase();
        headerRow.appendChild(th);
    });
    const actionsTh = document.createElement('th');
    actionsTh.textContent = 'ACTIONS';
    headerRow.appendChild(actionsTh);
    thead.appendChild(headerRow);
    tableEl.appendChild(thead);

    // Filas
    const tbody = document.createElement('tbody');
    data.forEach(item => {
        const tr = document.createElement('tr');
        keys.forEach(key => {
            const td = document.createElement('td');
            if (key === 'id') td.className = 'id-cell';
            td.textContent = item[key];
            tr.appendChild(td);
        });

        // Celda de acciones
        const actionsTd = document.createElement('td');
        actionsTd.className = 'actions-cell';

        const editBtn = document.createElement('button');
        editBtn.className   = 'btn-edit';
        editBtn.textContent = 'Edit — PUT';
        editBtn.onclick     = () => editItem(table, item.id);

        const deleteBtn = document.createElement('button');
        deleteBtn.className   = 'btn-delete';
        deleteBtn.textContent = 'Del — DELETE';
        deleteBtn.onclick     = () => showDeleteConfirm(table, item.id, actionsTd);

        actionsTd.appendChild(editBtn);
        actionsTd.appendChild(deleteBtn);
        tr.appendChild(actionsTd);
        tbody.appendChild(tr);
    });
    tableEl.appendChild(tbody);

    dataList.innerHTML = '';
    dataList.appendChild(tableEl);
}

// ── Confirmación inline de delete ─────────────────────────────────────────────
function showDeleteConfirm(table, id, cell) {
    cell.innerHTML = '';

    const confirmDiv  = document.createElement('div');
    confirmDiv.className = 'delete-confirm';

    const label = document.createElement('span');
    label.textContent = '¿Confirmar?';

    const yesBtn = document.createElement('button');
    yesBtn.className   = 'btn-confirm-yes';
    yesBtn.textContent = 'Sí, eliminar';
    yesBtn.onclick     = () => deleteItem(table, id);

    const noBtn = document.createElement('button');
    noBtn.className   = 'btn-confirm-no';
    noBtn.textContent = 'Cancelar';
    noBtn.onclick     = () => fetchData();

    confirmDiv.appendChild(label);
    confirmDiv.appendChild(yesBtn);
    confirmDiv.appendChild(noBtn);
    cell.appendChild(confirmDiv);
}

// ── Render campos del formulario ───────────────────────────────────────────────
function renderForm(table) {
    const fields = tableConfigs[table].fields;
    let html = '<div class="grid">';
    fields.forEach(field => {
        html += `<div><label for="${field}">${field.replace(/_/g, ' ').toUpperCase()}:
                 <input type="text" id="${field}" name="${field}" placeholder="Enter ${field}" required></label></div>`;
    });
    html += '</div>';
    formFields.innerHTML = html;
}

// ── Editar item (GET one → rellena form) ──────────────────────────────────────
async function editItem(table, id) {
    try {
        const res  = await fetch(`${apiBase}${table}/${id}`);
        const item = await res.json();
        if (item.error) throw new Error(item.error);

        currentId = id;
        formTitle.textContent    = `Editar registro (ID: ${id})`;
        methodBadge.textContent  = 'PUT';
        methodBadge.className    = 'badge badge-put';
        formContainer.className  = 'mode-put';
        submitBtn.textContent    = 'Guardar cambios — PUT';
        submitBtn.className      = 'put';

        tableConfigs[table].fields.forEach(field => {
            document.getElementById(field).value = item[field] ?? '';
        });
        document.getElementById('form-container').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// ── Eliminar item (DELETE) ─────────────────────────────────────────────────────
async function deleteItem(table, id) {
    try {
        const res    = await fetch(`${apiBase}${table}/${id}`, { method: 'DELETE' });
        const result = await res.json();
        showNotification(result.message || result.error, result.error ? 'error' : 'success');
        fetchData();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// ── Submit del formulario (POST / PUT) ────────────────────────────────────────
async function handleFormSubmit(e) {
    e.preventDefault();
    const table    = currentTable;
    const formData = new FormData(crudForm);
    const data     = Object.fromEntries(formData.entries());

    const method = currentId ? 'PUT'  : 'POST';
    const url    = currentId ? `${apiBase}${table}/${currentId}` : apiBase + table;

    try {
        const res    = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        showNotification(result.message || result.error, result.error ? 'error' : 'success');
        resetForm();
        fetchData();
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

// ── Reset a modo Create ────────────────────────────────────────────────────────
function resetForm() {
    currentId                = null;
    formTitle.textContent    = 'Crear nuevo registro';
    methodBadge.textContent  = 'POST';
    methodBadge.className    = 'badge badge-post';
    formContainer.className  = 'mode-post';
    submitBtn.textContent    = 'Guardar — POST';
    submitBtn.className      = 'post';
    crudForm.reset();
}

// ── Start ──────────────────────────────────────────────────────────────────────
init();
