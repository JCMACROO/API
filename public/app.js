// Constants
const apiBase = '/api/index.php/';
const tableSelect = document.getElementById('table-select');
const dataList = document.getElementById('data-list');
const crudForm = document.getElementById('crud-form');
const formFields = document.getElementById('form-fields');
const title = document.getElementById('current-table-title');
const formTitle = document.getElementById('form-title');

// Table structure configuration
const tableConfigs = {
    users: ['name', 'email'],
    categories: ['name'],
    priorities: ['level'],
    tasks: ['title', 'description', 'user_id', 'category_id', 'priority_id']
};

let currentId = null;

// Initialization
async function init() {
    tableSelect.onchange = () => {
        resetForm();
        fetchData();
    };
    crudForm.onsubmit = handleFormSubmit;
    fetchData();
}

// Fetch and render data
async function fetchData() {
    const table = tableSelect.value;
    title.innerText = `Table: ${table.charAt(0).toUpperCase() + table.slice(1)}`;
    dataList.innerHTML = '<p aria-busy="true">Fetching from API...</p>';
    
    try {
        const res = await fetch(apiBase + table);
        const data = await res.json();
        renderTable(data, table);
        renderForm(table);
    } catch (error) {
        dataList.innerHTML = `<p style="color:red">Error: ${error.message}</p>`;
    }
}

// Render dynamic table
function renderTable(data, table) {
    if (!data || data.length === 0 || data.error) {
        dataList.innerHTML = `<p>${data.error || 'No records found.'}</p>`;
        return;
    }

    let html = '<table><thead><tr>';
    const keys = Object.keys(data[0]);
    keys.forEach(key => html += `<th>${key.toUpperCase()}</th>`);
    html += '<th>ACTIONS</th></tr></thead><tbody>';

    data.forEach(item => {
        html += '<tr>';
        keys.forEach(key => html += `<td>${item[key]}</td>`);
        html += `<td class="actions-cell">
            <button class="outline" onclick="editItem('${table}', ${item.id})">Edit (PUT)</button>
            <button class="outline secondary" onclick="deleteItem('${table}', ${item.id})">Del (DELETE)</button>
        </td></tr>`;
    });
    html += '</tbody></table>';
    dataList.innerHTML = html;
}

// Render dynamic form fields
function renderForm(table) {
    const fields = tableConfigs[table];
    let html = '<div class="grid">';
    fields.forEach(field => {
        html += `<div><label for="${field}">${field.replace('_', ' ').toUpperCase()}:
                 <input type="text" id="${field}" name="${field}" placeholder="Enter ${field}" required></label></div>`;
    });
    html += '</div>';
    formFields.innerHTML = html;
}

// Edit item (Read single and populate form)
async function editItem(table, id) {
    try {
        const res = await fetch(`${apiBase}${table}/${id}`);
        const item = await res.json();
        if (item.error) throw new Error(item.error);

        currentId = id;
        formTitle.innerText = `Update Entry (ID: ${id})`;
        const fields = tableConfigs[table];
        fields.forEach(field => {
            document.getElementById(field).value = item[field];
        });
        window.scrollTo({ top: document.getElementById('form-container').offsetTop, behavior: 'smooth' });
    } catch (error) {
        alert(error.message);
    }
}

// Delete item
async function deleteItem(table, id) {
    if (!confirm(`Confirm deletion of record ${id} from ${table}?`)) return;
    try {
        const res = await fetch(`${apiBase}${table}/${id}`, { method: 'DELETE' });
        const result = await res.json();
        alert(result.message || result.error);
        fetchData();
    } catch (error) {
        alert(error.message);
    }
}

// Handle Form Submission (Create or Update)
async function handleFormSubmit(e) {
    e.preventDefault();
    const table = tableSelect.value;
    const formData = new FormData(crudForm);
    const data = Object.fromEntries(formData.entries());
    
    const method = currentId ? 'PUT' : 'POST';
    const url = currentId ? `${apiBase}${table}/${currentId}` : apiBase + table;

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        alert(result.message || result.error);
        resetForm();
        fetchData();
    } catch (error) {
        alert(error.message);
    }
}

// Reset form to Create mode
function resetForm() {
    currentId = null;
    formTitle.innerText = 'Create New Entry (POST)';
    crudForm.reset();
}

// Start
init();
