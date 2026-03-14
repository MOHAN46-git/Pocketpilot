// PocketPilot - Smart Expense Manager
// JavaScript Application

// ============================================
// Global Variables & Constants
// ============================================
const STORAGE_KEYS = {
    SALARY: 'pocketpilot_salary',
    TRANSACTIONS: 'pocketpilot_transactions'
};

let transactions = [];
let salary = 0;
let currentTransactionId = null;
let budgetPieChart = null;
let weeklyBarChart = null;
let usefulPieChart = null;
let insightsUsefulChart = null;
let categoryBarChart = null;
let monthlyTrendChart = null;

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeApp();
    setupEventListeners();
});

// Load data from LocalStorage
function loadData() {
    const savedSalary = localStorage.getItem(STORAGE_KEYS.SALARY);
    const savedTransactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    
    salary = savedSalary ? parseFloat(savedSalary) : 0;
    transactions = savedTransactions ? JSON.parse(savedTransactions) : [];
}

// Save data to LocalStorage
function saveData() {
    localStorage.setItem(STORAGE_KEYS.SALARY, salary);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

// Initialize the application
function initializeApp() {
    updateSalaryDisplay();
    updateDashboard();
    updateHistoryTable();
    initializeCharts();
}

// ============================================
// Event Listeners
// ============================================
function setupEventListeners() {
    // Salary input
    document.getElementById('set-salary-btn').addEventListener('click', setSalary);
    document.getElementById('salary-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') setSalary();
    });
    
    // Transaction form
    document.getElementById('transaction-form').addEventListener('submit', handleTransactionSubmit);
    
    // Set current date and time in form
    document.getElementById('transaction-date').valueAsDate = new Date();
    document.getElementById('transaction-time').value = new Date().toLocaleTimeString();
    
    // Useful spending modal buttons
    document.getElementById('useful-yes').addEventListener('click', () => markUseful(true));
    document.getElementById('useful-no').addEventListener('click', () => markUseful(false));
    
    // Edit transaction form
    document.getElementById('edit-transaction-form').addEventListener('submit', handleEditSubmit);
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    // Refresh history button
    document.getElementById('refresh-history').addEventListener('click', updateHistoryTable);
    
    // Reset time when modal opens
    document.getElementById('transactionModal').addEventListener('shown.bs.modal', function() {
        document.getElementById('transaction-date').valueAsDate = new Date();
        document.getElementById('transaction-time').value = new Date().toLocaleTimeString();
    });
}

// ============================================
// Salary Management
// ============================================
function setSalary() {
    const input = document.getElementById('salary-input');
    const value = parseFloat(input.value);
    
    if (isNaN(value) || value <= 0) {
        showToast('Please enter a valid salary amount', 'error');
        return;
    }
    
    salary = value;
    saveData();
    updateSalaryDisplay();
    updateDashboard();
    showToast('Salary updated successfully!', 'success');
    input.value = '';
}

function updateSalaryDisplay() {
    const display = document.getElementById('salary-display');
    const budgetCards = document.getElementById('budget-cards');
    
    if (salary > 0) {
        display.style.display = 'block';
        document.getElementById('display-salary').textContent = formatNumber(salary);
        budgetCards.style.display = 'flex';
    } else {
        display.style.display = 'none';
        budgetCards.style.display = 'none';
    }
}

// ============================================
// Dashboard Functions
// ============================================
function updateDashboard() {
    const budget = calculateBudget();
    updateSummaryCards(budget);
    updateBudgetCards(budget);
    updateCharts();
}

function calculateBudget() {
    const expenseUsed = transactions
        .filter(t => t.category === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const needUsed = transactions
        .filter(t => t.category === 'need')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalUsed = expenseUsed + needUsed;
    const savingsRemaining = salary - totalUsed;
    
    return {
        salary: salary,
        expenseBudget: salary * 0.5,
        expenseUsed: expenseUsed,
        needBudget: salary * 0.3,
        needUsed: needUsed,
        savingsBudget: salary * 0.2,
        savingsRemaining: savingsRemaining > 0 ? savingsRemaining : 0
    };
}

function updateSummaryCards(budget) {
    document.getElementById('summary-salary').textContent = formatNumber(budget.salary);
    document.getElementById('summary-expenses').textContent = formatNumber(budget.expenseUsed);
    document.getElementById('summary-needs').textContent = formatNumber(budget.needUsed);
    document.getElementById('summary-savings').textContent = formatNumber(budget.savingsRemaining);
}

function updateBudgetCards(budget) {
    if (salary === 0) return;
    
    document.getElementById('expense-budget').textContent = formatNumber(budget.expenseBudget);
    document.getElementById('expense-used').textContent = formatNumber(budget.expenseUsed);
    document.getElementById('expense-progress').style.width = Math.min((budget.expenseUsed / budget.expenseBudget) * 100, 100) + '%';
    
    document.getElementById('need-budget').textContent = formatNumber(budget.needBudget);
    document.getElementById('need-used').textContent = formatNumber(budget.needUsed);
    document.getElementById('need-progress').style.width = Math.min((budget.needUsed / budget.needBudget) * 100, 100) + '%';
    
    document.getElementById('savings-budget').textContent = formatNumber(budget.savingsBudget);
    document.getElementById('savings-remaining').textContent = formatNumber(budget.savingsRemaining);
    document.getElementById('savings-progress').style.width = Math.min((budget.savingsRemaining / budget.savingsBudget) * 100, 100) + '%';
}

// ============================================
// Chart Functions
// ============================================
function initializeCharts() {
    createBudgetPieChart();
    createWeeklyBarChart();
    createUsefulPieChart();
    createInsightsCharts();
}

function createBudgetPieChart() {
    const ctx = document.getElementById('budgetPieChart').getContext('2d');
    
    budgetPieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Expenses (50%)', 'Needs (30%)', 'Savings (20%)'],
            datasets: [{
                data: [50, 30, 20],
                backgroundColor: ['#e74c3c', '#f1c40f', '#2ecc71'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

function createWeeklyBarChart() {
    const ctx = document.getElementById('weeklyBarChart').getContext('2d');
    const weeklyData = getWeeklySpendingData();
    
    weeklyBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Spending',
                data: weeklyData,
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(46, 204, 113, 0.8)',
                    'rgba(241, 196, 15, 0.8)',
                    'rgba(231, 76, 60, 0.8)'
                ],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value;
                        }
                    }
                }
            }
        }
    });
}

function createUsefulPieChart() {
    const ctx = document.getElementById('usefulPieChart').getContext('2d');
    const usefulData = getUsefulData();
    
    usefulPieChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Useful', 'Not Useful'],
            datasets: [{
                data: [usefulData.useful, usefulData.notUseful],
                backgroundColor: ['#2ecc71', '#e74c3c'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

function createInsightsCharts() {
    // Useful vs Not Useful Chart
    const usefulCtx = document.getElementById('insightsUsefulChart').getContext('2d');
    const usefulData = getUsefulData();
    
    insightsUsefulChart = new Chart(usefulCtx, {
        type: 'doughnut',
        data: {
            labels: ['Useful', 'Not Useful'],
            datasets: [{
                data: [usefulData.useful, usefulData.notUseful],
                backgroundColor: ['#2ecc71', '#e74c3c'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    // Category Bar Chart
    const categoryCtx = document.getElementById('categoryBarChart').getContext('2d');
    const categoryData = getCategoryData();
    
    categoryBarChart = new Chart(categoryCtx, {
        type: 'bar',
        data: {
            labels: ['Expenses', 'Needs'],
            datasets: [{
                label: 'Amount (₹)',
                data: [categoryData.expense, categoryData.need],
                backgroundColor: ['#e74c3c', '#f1c40f'],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value;
                        }
                    }
                }
            }
        }
    });
    
    // Monthly Trend Chart
    const trendCtx = document.getElementById('monthlyTrendChart').getContext('2d');
    const trendData = getMonthlyTrendData();
    
    monthlyTrendChart = new Chart(trendCtx, {
        type: 'line',
        data: {
            labels: trendData.labels,
            datasets: [{
                label: 'Total Spending (₹)',
                data: trendData.data,
                fill: true,
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderColor: '#667eea',
                tension: 0.4,
                pointBackgroundColor: '#667eea',
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value;
                        }
                    }
                }
            }
        }
    });
    
    // Update insights stats
    updateInsightsStats(usefulData);
}

function updateCharts() {
    if (!salary) return;
    
    const budget = calculateBudget();
    
    // Update budget pie chart
    if (budgetPieChart) {
        const remainingExpense = Math.max(budget.expenseBudget - budget.expenseUsed, 0);
        const remainingNeed = Math.max(budget.needBudget - budget.needUsed, 0);
        budgetPieChart.data.datasets[0].data = [
            budget.expenseUsed,
            budget.needUsed,
            budget.savingsRemaining
        ];
        budgetPieChart.data.labels = [
            `Expenses (₹${formatNumber(budget.expenseUsed)})`,
            `Needs (₹${formatNumber(budget.needUsed)})`,
            `Savings (₹${formatNumber(budget.savingsRemaining)})`
        ];
        budgetPieChart.update();
    }
    
    // Update weekly bar chart
    if (weeklyBarChart) {
        weeklyBarChart.data.datasets[0].data = getWeeklySpendingData();
        weeklyBarChart.update();
    }
    
    // Update useful pie chart
    if (usefulPieChart) {
        const usefulData = getUsefulData();
        usefulPieChart.data.datasets[0].data = [usefulData.useful, usefulData.notUseful];
        usefulPieChart.update();
    }
    
    // Update insights charts
    if (insightsUsefulChart) {
        const usefulData = getUsefulData();
        insightsUsefulChart.data.datasets[0].data = [usefulData.useful, usefulData.notUseful];
        insightsUsefulChart.update();
    }
    
    if (categoryBarChart) {
        const categoryData = getCategoryData();
        categoryBarChart.data.datasets[0].data = [categoryData.expense, categoryData.need];
        categoryBarChart.update();
    }
    
    if (monthlyTrendChart) {
        const trendData = getMonthlyTrendData();
        monthlyTrendChart.data.labels = trendData.labels;
        monthlyTrendChart.data.datasets[0].data = trendData.data;
        monthlyTrendChart.update();
    }
    
    // Update insights stats
    updateInsightsStats(getUsefulData());
}

function updateInsightsStats(usefulData) {
    document.getElementById('total-useful').textContent = formatNumber(usefulData.useful);
    document.getElementById('total-not-useful').textContent = formatNumber(usefulData.notUseful);
    
    const total = usefulData.useful + usefulData.notUseful;
    const percentage = total > 0 ? Math.round((usefulData.useful / total) * 100) : 0;
    document.getElementById('useful-percentage').textContent = percentage;
}

// ============================================
// Data Helper Functions
// ============================================
function getWeeklySpendingData() {
    const now = new Date();
    const week1End = new Date(now);
    week1End.setDate(now.getDate() - 21);
    const week2End = new Date(now);
    week2End.setDate(now.getDate() - 14);
    const week3End = new Date(now);
    week3End.setDate(now.getDate() - 7);
    
    const week1 = transactions.filter(t => {
        const d = new Date(t.date);
        return d >= week1End && d < week2End;
    }).reduce((s, t) => s + t.amount, 0);
    
    const week2 = transactions.filter(t => {
        const d = new Date(t.date);
        return d >= week2End && d < week3End;
    }).reduce((s, t) => s + t.amount, 0);
    
    const week3 = transactions.filter(t => {
        const d = new Date(t.date);
        return d >= week3End && d <= now;
    }).reduce((s, t) => s + t.amount, 0);
    
    // Current week (partial)
    const currentWeek = transactions.filter(t => {
        const d = new Date(t.date);
        return d > now;
    }).reduce((s, t) => s + t.amount, 0);
    
    return [week1, week2, week3, currentWeek];
}

function getUsefulData() {
    const useful = transactions
        .filter(t => t.isUseful === true)
        .reduce((sum, t) => sum + t.amount, 0);
    
    const notUseful = transactions
        .filter(t => t.isUseful === false)
        .reduce((sum, t) => sum + t.amount, 0);
    
    return { useful, notUseful };
}

function getCategoryData() {
    const expense = transactions
        .filter(t => t.category === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const need = transactions
        .filter(t => t.category === 'need')
        .reduce((sum, t) => sum + t.amount, 0);
    
    return { expense, need };
}

function getMonthlyTrendData() {
    const monthlyData = {};
    const now = new Date();
    
    // Get last 6 months
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        monthlyData[key] = 0;
    }
    
    transactions.forEach(t => {
        const d = new Date(t.date);
        const key = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        if (monthlyData.hasOwnProperty(key)) {
            monthlyData[key] += t.amount;
        }
    });
    
    return {
        labels: Object.keys(monthlyData),
        data: Object.values(monthlyData)
    };
}

// ============================================
// Transaction Management
// ============================================
function handleTransactionSubmit(e) {
    e.preventDefault();
    
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const category = document.getElementById('transaction-category').value;
    const description = document.getElementById('transaction-description').value;
    const date = document.getElementById('transaction-date').value;
    const time = document.getElementById('transaction-time').value;
    
    const transaction = {
        id: Date.now(),
        amount: amount,
        category: category,
        description: description,
        date: date,
        time: time,
        isUseful: null
    };
    
    transactions.push(transaction);
    saveData();
    
    // Reset form
    document.getElementById('transaction-form').reset();
    document.getElementById('transaction-date').valueAsDate = new Date();
    document.getElementById('transaction-time').value = new Date().toLocaleTimeString();
    
    // Show useful modal
    currentTransactionId = transaction.id;
    document.getElementById('useful-amount').textContent = amount;
    
    // Close transaction modal and show useful modal
    const transactionModal = bootstrap.Modal.getInstance(document.getElementById('transactionModal'));
    transactionModal.hide();
    
    const usefulModal = new bootstrap.Modal(document.getElementById('usefulModal'));
    usefulModal.show();
}

function markUseful(isUseful) {
    const transaction = transactions.find(t => t.id === currentTransactionId);
    if (transaction) {
        transaction.isUseful = isUseful;
        saveData();
        updateDashboard();
        updateHistoryTable();
    }
    
    const usefulModal = bootstrap.Modal.getInstance(document.getElementById('usefulModal'));
    usefulModal.hide();
    currentTransactionId = null;
    
    showToast('Transaction added successfully!', 'success');
}

function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        updateDashboard();
        updateHistoryTable();
        showToast('Transaction deleted!', 'success');
    }
}

function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    document.getElementById('edit-transaction-id').value = id;
    document.getElementById('edit-transaction-amount').value = transaction.amount;
    document.getElementById('edit-transaction-category').value = transaction.category;
    document.getElementById('edit-transaction-description').value = transaction.description;
    document.getElementById('edit-transaction-date').value = transaction.date;
    
    const editModal = new bootstrap.Modal(document.getElementById('editTransactionModal'));
    editModal.show();
}

function handleEditSubmit(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('edit-transaction-id').value);
    const transaction = transactions.find(t => t.id === id);
    
    if (transaction) {
        transaction.amount = parseFloat(document.getElementById('edit-transaction-amount').value);
        transaction.category = document.getElementById('edit-transaction-category').value;
        transaction.description = document.getElementById('edit-transaction-description').value;
        transaction.date = document.getElementById('edit-transaction-date').value;
        
        saveData();
        updateDashboard();
        updateHistoryTable();
        
        const editModal = bootstrap.Modal.getInstance(document.getElementById('editTransactionModal'));
        editModal.hide();
        
        showToast('Transaction updated!', 'success');
    }
}

// ============================================
// History Table
// ============================================
function updateHistoryTable() {
    const tbody = document.getElementById('history-tbody');
    const noTransactions = document.getElementById('no-transactions');
    
    if (transactions.length === 0) {
        tbody.innerHTML = '';
        noTransactions.style.display = 'block';
        return;
    }
    
    noTransactions.style.display = 'none';
    
    // Sort by date descending
    const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    tbody.innerHTML = sorted.map(t => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td>${t.time}</td>
            <td class="fw-bold">₹${formatNumber(t.amount)}</td>
            <td>
                <span class="badge-${t.category}">
                    ${t.category.charAt(0).toUpperCase() + t.category.slice(1)}
                </span>
            </td>
            <td>${t.description}</td>
            <td>
                ${t.isUseful === null ? '<span class="text-muted">-</span>' : 
                  t.isUseful ? '<span class="badge-useful">Useful</span>' : 
                  '<span class="badge-not-useful">Not Useful</span>'}
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="editTransaction(${t.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTransaction(${t.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// ============================================a
// Navigation
// ============================================
function handleNavigation(e) {
    e.preventDefault();
    
    const page = e.currentTarget.getAttribute('data-page');
    
    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
    
    // Show selected page
    document.querySelectorAll('.page').forEach(p => {
        p.style.display = 'none';
    });
    document.getElementById(`${page}-page`).style.display = 'block';
    
    // Update charts when switching to insights
    if (page === 'insights') {
        updateCharts();
    }
}

// ============================================
// Utility Functions
// ============================================
function formatNumber(num) {
    return Math.round(num).toLocaleString('en-IN');
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
    });
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastTitle = document.getElementById('toast-title');
    const toastMessage = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');
    
    toast.classList.remove('bg-success', 'bg-danger', 'bg-warning', 'text-white');
    
    if (type === 'success') {
        toast.classList.add('bg-success', 'text-white');
        toastTitle.textContent = 'Success';
        toastIcon.className = 'fas fa-check-circle me-2';
    } else if (type === 'error') {
        toast.classList.add('bg-danger', 'text-white');
        toastTitle.textContent = 'Error';
        toastIcon.className = 'fas fa-exclamation-circle me-2';
    }
    
    toastMessage.textContent = message;
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}

