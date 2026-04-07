// Daily Transactions App - script.js
// Handles logic for adding, viewing, filtering transactions with localStorage

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';

const form = document.getElementById('transactionForm');
const list = document.getElementById('transactionsList');
const emptyState = document.getElementById('emptyState');
const totalInEl = document.getElementById('totalIn');
const totalOutEl = document.getElementById('totalOut');

const filterBtns = {
  all: document.getElementById('filterAll'),
  in: document.getElementById('filterIn'),
  out: document.getElementById('filterOut')
};

// Filter today instead of out for simplicity
filterBtns.out.textContent = 'Today';

function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

function calculateTotals(filtered = transactions) {
  const inTotal = filtered
    .filter(t => t.type === 'in')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const outTotal = filtered
    .filter(t => t.type === 'out')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  
  totalInEl.textContent = `$${inTotal.toFixed(2)}`;
  totalOutEl.textContent = `$${outTotal.toFixed(2)}`;
}

function renderTransactions() {
  const filtered = applyFilter(transactions);
  list.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.style.display = 'block';
    calculateTotals([]);
    return;
  }

  emptyState.style.display = 'none';

  filtered.forEach((transaction, index) => {
    const item = document.createElement('div');
    item.className = `transaction-item p-4 bg-gray-50 rounded-xl border-l-4 ${transaction.type === 'in' ? 'border-green-400 hover:bg-green-50' : 'border-red-400 hover:bg-red-50'} shadow-sm transition-all duration-200 flex justify-between items-center cursor-pointer hover:shadow-md`;
    item.onclick = () => deleteTransaction(index); // Use global index for simplicity

    const typeIcon = transaction.type === 'in' ? '📈' : '📉';
    const amountClass = transaction.type === 'in' ? 'text-green-600 font-bold' : 'text-red-600 font-bold';

    item.innerHTML = `
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="text-xl">${typeIcon}</span>
          <span class="font-semibold text-gray-800">${transaction.category}</span>
        </div>
        <div class="text-xs text-gray-500">${new Date(transaction.date).toLocaleDateString()}</div>
      </div>
      <div class="text-right">
        <div class="${amountClass} text-lg font-bold">$${parseFloat(transaction.amount).toFixed(2)}</div>
        <button onclick="event.stopPropagation(); deleteTransaction(${index})" class="mt-1 text-xs text-red-500 hover:text-red-700 font-medium">Delete</button>
      </div>
    `;
    list.appendChild(item);
  });

  calculateTotals(filtered);
}

function applyFilter(transactions) {
  let filtered = transactions;
  if (currentFilter === 'in') {
    filtered = transactions.filter(t => t.type === 'in');
  } else if (currentFilter === 'out') {
    filtered = transactions.filter(t => t.type === 'out');
  } else if (currentFilter === 'today') {
    const today = new Date().toISOString().split('T')[0];
    filtered = transactions.filter(t => t.date === today);
  }
  return filtered;
}

function deleteTransaction(index) {
  if (confirm('Delete this transaction?')) {
    transactions.splice(index, 1);
    saveTransactions();
    renderTransactions();
  }
}

function setFilter(filter) {
  currentFilter = filter;
  Object.values(filterBtns).forEach(btn => btn.classList.remove('bg-blue-600', 'ring-2', 'ring-blue-200'));
  filterBtns[filter].classList.add('bg-blue-600', 'ring-2', 'ring-blue-200');
  renderTransactions();
}

// Event listeners
form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const type = document.getElementById('type').value;
  const category = document.getElementById('category').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const date = document.getElementById('date').value || new Date().toISOString().split('T')[0];

  if (!category || isNaN(amount) || amount <= 0) {
    alert('Please fill all fields correctly.');
    return;
  }

  transactions.unshift({
    type,
    category,
    amount: amount.toString(),
    date
  });

  saveTransactions();
  form.reset();
  document.getElementById('date').value = new Date().toISOString().split('T')[0];
  renderTransactions();
});

// Filter buttons
filterBtns.all.onclick = () => setFilter('all');
filterBtns.in.onclick = () => setFilter('in');
filterBtns.out.onclick = () => setFilter('today');

// Init
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('date').value = new Date().toISOString().split('T')[0];
  Object.values(filterBtns).forEach((btn, i) => {
    if (i === 0) btn.classList.add('bg-blue-600', 'ring-2', 'ring-blue-200');
  });
  renderTransactions();
});
