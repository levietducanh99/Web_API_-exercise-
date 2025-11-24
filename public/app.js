const API_URL = 'https://jsonplaceholder.typicode.com/users';
const usersTableBody = document.querySelector('#usersTable tbody');
const userForm = document.getElementById('userForm');
const errorMsg = document.getElementById('errorMsg');
const searchInput = document.getElementById('searchInput');
const paginationDiv = document.getElementById('pagination');
const cancelEditBtn = document.getElementById('cancelEdit');

let users = [];
let filteredUsers = [];
let currentPage = 1;
const pageSize = 5;

// Fetch users from API
async function fetchUsers() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Failed to fetch users');
    users = await res.json();
    filteredUsers = users;
    renderTable();
    renderPagination();
  } catch (err) {
    showError(err.message);
  }
}

// Render users table
function renderTable() {
  usersTableBody.innerHTML = '';
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  const pageUsers = filteredUsers.slice(start, end);
  pageUsers.forEach(user => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.phone}</td>
      <td>
        <button onclick="editUser(${user.id})">Edit</button>
        <button onclick="deleteUser(${user.id})">Delete</button>
      </td>
    `;
    usersTableBody.appendChild(tr);
  });
}

// Render pagination buttons
function renderPagination() {
  paginationDiv.innerHTML = '';
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.className = i === currentPage ? 'active' : '';
    btn.onclick = () => { currentPage = i; renderTable(); renderPagination(); };
    paginationDiv.appendChild(btn);
  }
}

// Search users by name
searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase();
  filteredUsers = users.filter(u => u.name.toLowerCase().includes(query));
  currentPage = 1;
  renderTable();
  renderPagination();
});

// Show error message
function showError(msg) {
  errorMsg.textContent = msg;
  setTimeout(() => errorMsg.textContent = '', 3000);
}

// Add or update user
userForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('userId').value;
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  try {
    if (id) {
      // Update
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone })
      });
      if (!res.ok) throw new Error('Failed to update user');
      // Update UI manually
      const idx = users.findIndex(u => u.id == id);
      if (idx !== -1) {
        users[idx] = { ...users[idx], name, email, phone };
        filteredUsers = users;
        renderTable();
      }
      userForm.reset();
      document.getElementById('userId').value = '';
      cancelEditBtn.style.display = 'none';
    } else {
      // Create
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone })
      });
      if (!res.ok) throw new Error('Failed to add user');
      const newUser = await res.json();
      // Add to UI manually
      newUser.id = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
      users.push(newUser);
      filteredUsers = users;
      renderTable();
      renderPagination();
      userForm.reset();
    }
  } catch (err) {
    showError(err.message);
  }
});

// Edit user
window.editUser = function(id) {
  const user = users.find(u => u.id == id);
  if (user) {
    document.getElementById('userId').value = user.id;
    document.getElementById('name').value = user.name;
    document.getElementById('email').value = user.email;
    document.getElementById('phone').value = user.phone;
    cancelEditBtn.style.display = 'inline-block';
  }
};

// Cancel edit
cancelEditBtn.addEventListener('click', () => {
  userForm.reset();
  document.getElementById('userId').value = '';
  cancelEditBtn.style.display = 'none';
});

// Delete user
window.deleteUser = async function(id) {
  if (!confirm('Delete this user?')) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete user');
    // Remove from UI manually
    users = users.filter(u => u.id != id);
    filteredUsers = users;
    renderTable();
    renderPagination();
  } catch (err) {
    showError(err.message);
  }
};

// Initial load
fetchUsers();

