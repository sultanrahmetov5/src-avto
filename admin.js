// Админ панелі JavaScript коды
let currentAdmin = null;
let charts = {};

// Бет жүктелгенде
document.addEventListener('DOMContentLoaded', function() {
    // Кіру формасын басқару
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        login();
    });
    
    // Бүйірлік мәзір батырмаларын басқару
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });
    
    // Кіру жағдайын тексеру
    checkLoginStatus();
});

// Кіру функциясы
async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            currentAdmin = result.user;
            localStorage.setItem('admin', JSON.stringify(currentAdmin));
            showAdminPanel();
            loadDashboardData();
        } else {
            alert('Қате логин немесе құпия сөз!');
        }
    } catch (error) {
        console.error('Кіру қатесі:', error);
        alert('Жүйелік қате!');
    }
}

// Шығу функциясы
function logout() {
    currentAdmin = null;
    localStorage.removeItem('admin');
    showLoginForm();
}

// Кіру жағдайын тексеру
function checkLoginStatus() {
    const savedAdmin = localStorage.getItem('admin');
    if (savedAdmin) {
        currentAdmin = JSON.parse(savedAdmin);
        showAdminPanel();
        loadDashboardData();
    } else {
        showLoginForm();
    }
}

// Кіру формасын көрсету
function showLoginForm() {
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('adminPanel').style.display = 'none';
}

// Админ панелін көрсету
function showAdminPanel() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    document.getElementById('adminWelcome').textContent = `Қош келдіңіз, ${currentAdmin.username}`;
}

// Бөлімдер арасында ауысу
function switchTab(tabName) {
    // Барлық бөлімдерді жасыру
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.style.display = 'none';
    });
    
    // Барлық сілтемелерді белсенсіз ету
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Таңдалған бөлімді көрсету
    document.getElementById(`${tabName}Tab`).style.display = 'block';
    
    // Таңдалған сілтемені белсенді ету
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    
    // Бөлімге қатысты деректерді жүктеу
    switch(tabName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'masters':
            loadMasters();
            break;
        case 'clients':
            loadClients();
            break;
        case 'cars':
            loadCars();
            break;
        case 'sales':
            loadSales();
            break;
        case 'expenses':
            loadExpenses();
            break;
        case 'reports':
            loadReports();
            break;
    }
}

// Бақылау тақтасын жүктеу
async function loadDashboardData() {
    try {
        const response = await fetch('/api/statistics');
        const stats = await response.json();
        
        // Негізгі статистика
        document.getElementById('totalCars').textContent = stats.totalCars;
        document.getElementById('soldCars').textContent = stats.soldCars;
        document.getElementById('totalClients').textContent = stats.totalClients;
        document.getElementById('totalRevenue').textContent = stats.totalRevenue.toLocaleString('kk-KZ') + ' ₸';
        
        // Мастерлердің өнімділігі
        const masterPerformance = document.getElementById('masterPerformance');
        if (stats.masterPerformance && stats.masterPerformance.length > 0) {
            masterPerformance.innerHTML = stats.masterPerformance.map(master => `
                <div class="master-card">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${master.name}</strong><br>
                            <small>${master.position}</small>
                        </div>
                        <div class="text-end">
                            <div>${master.monthlySales}/${master.monthlyTarget}</div>
                            <small>${master.achievement}%</small>
                        </div>
                    </div>
                    <div class="progress mt-2">
                        <div class="progress-bar" role="progressbar" 
                             style="width: ${Math.min(master.achievement, 100)}%">
                        </div>
                    </div>
                </div>
            `).join('');
        } else {
            masterPerformance.innerHTML = '<p>Мастерлер жоқ</p>';
        }
        
        // Соңғы сатылымдар
        const recentSalesList = document.getElementById('recentSalesList');
        if (stats.recentSales.length > 0) {
            recentSalesList.innerHTML = stats.recentSales.map(sale => `
                <div class="d-flex justify-content-between border-bottom py-2">
                    <div>
                        <small>${sale.date}</small><br>
                        ${sale.carBrand} ${sale.carModel}
                    </div>
                    <div>
                        <strong>${sale.price ? sale.price.toLocaleString('kk-KZ') + ' ₸' : '-'}</strong>
                    </div>
                </div>
            `).join('');
        } else {
            recentSalesList.innerHTML = '<p>Сатылымдар жоқ</p>';
        }
    } catch (error) {
        console.error('Статистиканы жүктеу қатесі:', error);
    }
}

// Мастерлерді жүктеу
async function loadMasters() {
    try {
        const response = await fetch('/api/masters');
        const masters = await response.json();
        
        const tbody = document.getElementById('mastersTableBody');
        tbody.innerHTML = '';
        
        if (masters.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Мастерлер жоқ</td></tr>';
            return;
        }
        
        // Әр мастердің статистикасын алу
        const mastersWithStats = await Promise.all(
            masters.map(async master => {
                try {
                    const statsResponse = await fetch(`/api/masters/${master.id}/sales`);
                    const stats = await statsResponse.json();
                    return { ...master, ...stats };
                } catch (error) {
                    return { ...master, totalSales: 0, monthlySales: 0, totalRevenue: 0 };
                }
            })
        );
        
        mastersWithStats.forEach(master => {
            const achievement = master.monthlyTarget ? 
                Math.round((master.monthlySales / master.monthlyTarget) * 100) : 0;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${master.id}</td>
                <td>${master.name}</td>
                <td>${master.position}</td>
                <td>${master.monthlyTarget || 0}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <div class="progress flex-grow-1" style="height: 20px;">
                            <div class="progress-bar ${achievement >= 100 ? 'bg-success' : achievement >= 70 ? 'bg-warning' : 'bg-danger'}" 
                                 role="progressbar" style="width: ${Math.min(achievement, 100)}%">
                                ${achievement}%
                            </div>
                        </div>
                        <span class="ms-2">${master.monthlySales}</span>
                    </div>
                </td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="editMaster(${master.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteMaster(${master.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Мастерлерді жүктеу қатесі:', error);
    }
}

// Клиенттерді жүктеу
async function loadClients() {
    try {
        const response = await fetch('/api/clients');
        const clients = await response.json();
        
        const tbody = document.getElementById('clientsTableBody');
        tbody.innerHTML = '';
        
        if (clients.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">Клиенттер жоқ</td></tr>';
            return;
        }
        
        // Әр клиенттің заявкаларын есептеу
        const requestsResponse = await fetch('/api/requests');
        const requests = await requestsResponse.json();
        
        clients.forEach(client => {
            const clientRequests = requests.filter(req => req.clientPhone === client.phone).length;
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${client.id}</td>
                <td>${client.name}</td>
                <td>${client.phone}</td>
                <td>${clientRequests}</td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="editClient(${client.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteClient(${client.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Клиенттерді жүктеу қатесі:', error);
    }
}

// Көліктерді жүктеу
async function loadCars() {
    try {
        const response = await fetch('/api/cars');
        const cars = await response.json();
        
        const tbody = document.getElementById('carsTableBody');
        tbody.innerHTML = '';
        
        if (cars.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">Көліктер жоқ</td></tr>';
            return;
        }
        
        cars.forEach(car => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${car.id}</td>
                <td>${car.brand}</td>
                <td>${car.model}</td>
                <td>${car.year || '-'}</td>
                <td>${car.engine || '-'}</td>
                <td>${car.price ? car.price.toLocaleString('kk-KZ') + ' ₸' : '-'}</td>
                <td>
                    <span class="badge ${car.available ? 'bg-success' : 'bg-danger'}">
                        ${car.available ? 'Қолжетімді' : 'Сатылған'}
                    </span>
                </td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-outline-primary" onclick="editCar(${car.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteCar(${car.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Көліктерді жүктеу қатесі:', error);
    }
}

// Сатылымдарды жүктеу
async function loadSales() {
    try {
        const response = await fetch('/api/sales-details');
        const sales = await response.json();
        
        const tbody = document.getElementById('salesTableBody');
        tbody.innerHTML = '';
        
        if (sales.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">Сатылымдар жоқ</td></tr>';
            return;
        }
        
        // Сатылым қосу формасы үшін деректерді жүктеу
        await loadCarsForSale();
        await loadClientsForSale();
        await loadMastersForSale();
        
        sales.forEach(sale => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${sale.id}</td>
                <td>${sale.clientName}</td>
                <td>${sale.carBrand} ${sale.carModel}</td>
                <td>${sale.masterName}</td>
                <td>${sale.price ? sale.price.toLocaleString('kk-KZ') + ' ₸' : '-'}</td>
                <td>${sale.date}</td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteSale(${sale.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Сатылымдарды жүктеу қатесі:', error);
    }
}

// Сатылым қосу формасы үшін көліктерді жүктеу
async function loadCarsForSale() {
    try {
        const response = await fetch('/api/cars');
        const cars = await response.json();
        
        const select = document.getElementById('saleCarId');
        select.innerHTML = '<option value="">Көлік таңдаңыз</option>';
        
        // Тек қолжетімді көліктерді көрсету
        const availableCars = cars.filter(car => car.available);
        
        availableCars.forEach(car => {
            const option = document.createElement('option');
            option.value = car.id;
            option.textContent = `${car.brand} ${car.model} (${car.year}) - ${car.price ? car.price.toLocaleString('kk-KZ') + ' ₸' : ''}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Көліктерді жүктеу қатесі:', error);
    }
}

// Сатылым қосу формасы үшін клиенттерді жүктеу
async function loadClientsForSale() {
    try {
        const response = await fetch('/api/clients');
        const clients = await response.json();
        
        const select = document.getElementById('saleClientId');
        select.innerHTML = '<option value="">Клиент таңдаңыз</option>';
        
        clients.forEach(client => {
            const option = document.createElement('option');
            option.value = client.id;
            option.textContent = `${client.name} (${client.phone})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Клиенттерді жүктеу қатесі:', error);
    }
}

// Сатылым қосу формасы үшін мастерлерді жүктеу
async function loadMastersForSale() {
    try {
        const response = await fetch('/api/masters');
        const masters = await response.json();
        
        const select = document.getElementById('saleMasterId');
        select.innerHTML = '<option value="">Мастер таңдаңыз</option>';
        
        masters.forEach(master => {
            const option = document.createElement('option');
            option.value = master.id;
            option.textContent = `${master.name} - ${master.position}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Мастерлерді жүктеу қатесі:', error);
    }
}

// Шығындарды жүктеу
async function loadExpenses() {
    try {
        const response = await fetch('/api/expenses');
        const expenses = await response.json();
        
        const tbody = document.getElementById('expensesTableBody');
        tbody.innerHTML = '';
        
        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Шығындар жоқ</td></tr>';
            return;
        }
        
        expenses.forEach(expense => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${expense.id}</td>
                <td>${expense.category}</td>
                <td>${expense.description || '-'}</td>
                <td>${expense.amount ? expense.amount.toLocaleString('kk-KZ') + ' ₸' : '-'}</td>
                <td>${expense.date}</td>
                <td class="table-actions">
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteExpense(${expense.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Шығындарды жүктеу қатесі:', error);
    }
}

// Есептерді жүктеу
async function loadReports() {
    try {
        const response = await fetch('/api/statistics');
        const stats = await response.json();
        
        // Қаржылық көрсеткіштер
        document.getElementById('totalIncome').textContent = stats.totalRevenue.toLocaleString('kk-KZ') + ' ₸';
        document.getElementById('totalExpenses').textContent = stats.totalExpenses.toLocaleString('kk-KZ') + ' ₸';
        document.getElementById('netProfit').textContent = stats.netProfit.toLocaleString('kk-KZ') + ' ₸';
        
        // Диаграммаларды құру
        createCharts(stats);
    } catch (error) {
        console.error('Есептерді жүктеу қатесі:', error);
    }
}

// Диаграммаларды құру
function createCharts(stats) {
    // Ескі диаграммаларды жою
    Object.values(charts).forEach(chart => {
        if (chart) chart.destroy();
    });
    charts = {};
    
    // Айлық сатылымдар диаграммасы
    const monthlySalesCtx = document.getElementById('monthlySalesChart').getContext('2d');
    charts.monthlySales = new Chart(monthlySalesCtx, {
        type: 'bar',
        data: {
            labels: ['Қаң', 'Ақп', 'Нау', 'Сәу', 'Мам', 'Мау', 'Шіл', 'Там', 'Қыр', 'Қаз', 'Қар', 'Жел'],
            datasets: [{
                label: 'Сатылымдар саны',
                data: [12, 19, 8, 15, 12, 10, 14, 18, 12, 15, 11, 13],
                backgroundColor: '#d50032'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
    
    // Шығындар диаграммасы
    const expensesCtx = document.getElementById('expensesChart').getContext('2d');
    
    // Шығындарды топтастыру
    const expenseCategories = {};
    if (stats.expensesByCategory) {
        stats.expensesByCategory.forEach(expense => {
            if (!expenseCategories[expense.category]) {
                expenseCategories[expense.category] = 0;
            }
            expenseCategories[expense.category] += expense.amount;
        });
    }
    
    charts.expenses = new Chart(expensesCtx, {
        type: 'pie',
        data: {
            labels: Object.keys(expenseCategories),
            datasets: [{
                data: Object.values(expenseCategories),
                backgroundColor: [
                    '#d50032', '#0047ab', '#ff6b6b', '#2ecc71', '#f39c12',
                    '#9b59b6', '#1abc9c', '#34495e', '#e74c3c', '#3498db'
                ]
            }]
        }
    });
}

// Жаңа мастер қосу
async function addMaster() {
    const name = document.getElementById('masterName').value;
    const position = document.getElementById('masterPosition').value;
    const target = parseInt(document.getElementById('masterTarget').value);
    const specialization = document.getElementById('masterSpecialization').value;
    
    if (!name || !position || !target) {
        alert('Барлық міндетті өрістерді толтырыңыз!');
        return;
    }
    
    try {
        const response = await fetch('/api/masters', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                name, 
                position, 
                monthlyTarget: target,
                specialization: specialization || ''
            })
        });
        
        if (response.ok) {
            // Модаль терезені жабу
            const modal = bootstrap.Modal.getInstance(document.getElementById('addMasterModal'));
            modal.hide();
            
            // Форманы тазалау
            document.getElementById('addMasterForm').reset();
            
            // Мастерлер тізімін жаңарту
            loadMasters();
            
            alert('Мастер сәтті қосылды!');
        } else {
            alert('Мастер қосу қатесі!');
        }
    } catch (error) {
        console.error('Мастер қосу қатесі:', error);
        alert('Жүйелік қате!');
    }
}

// Жаңа клиент қосу
async function addClient() {
    const name = document.getElementById('clientName').value;
    const phone = document.getElementById('clientPhone').value;
    
    if (!name || !phone) {
        alert('Барлық өрістерді толтырыңыз!');
        return;
    }
    
    try {
        const response = await fetch('/api/clients', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, phone })
        });
        
        if (response.ok) {
            // Модаль терезені жабу
            const modal = bootstrap.Modal.getInstance(document.getElementById('addClientModal'));
            modal.hide();
            
            // Форманы тазалау
            document.getElementById('addClientForm').reset();
            
            // Клиенттер тізімін жаңарту
            loadClients();
            
            alert('Клиент сәтті қосылды!');
        } else {
            alert('Клиент қосу қатесі!');
        }
    } catch (error) {
        console.error('Клиент қосу қатесі:', error);
        alert('Жүйелік қате!');
    }
}

// Жаңа көлік қосу
async function addCar() {
    const brand = document.getElementById('carBrand').value;
    const model = document.getElementById('carModel').value;
    const year = parseInt(document.getElementById('carYear').value);
    const engine = document.getElementById('carEngine').value;
    const price = parseInt(document.getElementById('carPrice').value);
    const image = document.getElementById('carImage').value;
    
    if (!brand || !model || !year || !engine || !price) {
        alert('Барлық міндетті өрістерді толтырыңыз!');
        return;
    }
    
    try {
        const response = await fetch('/api/cars', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                brand, 
                model, 
                year,
                engine,
                price,
                image: image || demoImage(`${brand} ${model}`)
            })
        });
        
        if (response.ok) {
            // Модаль терезені жабу
            const modal = bootstrap.Modal.getInstance(document.getElementById('addCarModal'));
            modal.hide();
            
            // Форманы тазалау
            document.getElementById('addCarForm').reset();
            
            // Көліктер тізімін жаңарту
            loadCars();
            
            alert('Көлік сәтті қосылды!');
        } else {
            alert('Көлік қосу қатесі!');
        }
    } catch (error) {
        console.error('Көлік қосу қатесі:', error);
        alert('Жүйелік қате!');
    }
}

// Жаңа сатылым қосу
async function addSale() {
    const carId = document.getElementById('saleCarId').value;
    const clientId = document.getElementById('saleClientId').value;
    const masterId = document.getElementById('saleMasterId').value;
    const price = parseInt(document.getElementById('salePrice').value);
    
    if (!carId || !clientId || !masterId || !price) {
        alert('Барлық өрістерді толтырыңыз!');
        return;
    }
    
    try {
        const response = await fetch('/api/sales', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                carId: parseInt(carId),
                clientId: parseInt(clientId),
                masterId: parseInt(masterId),
                price
            })
        });
        
        if (response.ok) {
            // Модаль терезені жабу
            const modal = bootstrap.Modal.getInstance(document.getElementById('addSaleModal'));
            modal.hide();
            
            // Форманы тазалау
            document.getElementById('addSaleForm').reset();
            
            // Сатылымдар тізімін жаңарту
            loadSales();
            
            alert('Сатылым сәтті қосылды!');
        } else {
            alert('Сатылым қосу қатесі!');
        }
    } catch (error) {
        console.error('Сатылым қосу қатесі:', error);
        alert('Жүйелік қате!');
    }
}

// Жаңа шығын қосу
async function addExpense() {
    const category = document.getElementById('expenseCategory').value;
    const description = document.getElementById('expenseDescription').value;
    const amount = parseInt(document.getElementById('expenseAmount').value);
    const date = document.getElementById('expenseDate').value;
    
    if (!category || !description || !amount || !date) {
        alert('Барлық өрістерді толтырыңыз!');
        return;
    }
    
    try {
        const response = await fetch('/api/expenses', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                category,
                description,
                amount,
                date
            })
        });
        
        if (response.ok) {
            // Модаль терезені жабу
            const modal = bootstrap.Modal.getInstance(document.getElementById('addExpenseModal'));
            modal.hide();
            
            // Форманы тазалау
            document.getElementById('addExpenseForm').reset();
            
            // Шығындар тізімін жаңарту
            loadExpenses();
            
            alert('Шығын сәтті қосылды!');
        } else {
            alert('Шығын қосу қатесі!');
        }
    } catch (error) {
        console.error('Шығын қосу қатесі:', error);
        alert('Жүйелік қате!');
    }
}

// Мастерді өзгерту
function editMaster(id) {
    alert(`Мастерді өзгерту функциясы: ${id}`);
    // Бұл жерде модаль терезе ашылып, мастерді өзгертуге болады
}

// Мастерді жою
async function deleteMaster(id) {
    if (confirm('Бұл мастерді жойғыңыз келе ме?')) {
        try {
            const response = await fetch(`/api/masters/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadMasters();
                alert('Мастер сәтті жойылды!');
            } else {
                alert('Мастерді жою қатесі!');
            }
        } catch (error) {
            console.error('Мастерді жою қатесі:', error);
            alert('Жүйелік қате!');
        }
    }
}

// Клиентті өзгерту
function editClient(id) {
    alert(`Клиентті өзгерту функциясы: ${id}`);
}

// Клиентті жою
async function deleteClient(id) {
    if (confirm('Бұл клиентті жойғыңыз келе ме?')) {
        try {
            const response = await fetch(`/api/clients/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadClients();
                alert('Клиент сәтті жойылды!');
            } else {
                alert('Клиентті жою қатесі!');
            }
        } catch (error) {
            console.error('Клиентті жою қатесі:', error);
            alert('Жүйелік қате!');
        }
    }
}

// Көлікті өзгерту
function editCar(id) {
    alert(`Көлікті өзгерту функциясы: ${id}`);
}

// Көлікті жою
async function deleteCar(id) {
    if (confirm('Бұл көлікті жойғыңыз келе ме?')) {
        try {
            const response = await fetch(`/api/cars/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadCars();
                alert('Көлік сәтті жойылды!');
            } else {
                alert('Көлікті жою қатесі!');
            }
        } catch (error) {
            console.error('Көлікті жою қатесі:', error);
            alert('Жүйелік қате!');
        }
    }
}

// Сатылымды жою
async function deleteSale(id) {
    if (confirm('Бұл сатылымды жойғыңыз келе ме?')) {
        try {
            const response = await fetch(`/api/sales/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadSales();
                alert('Сатылым сәтті жойылды!');
            } else {
                alert('Сатылымды жою қатесі!');
            }
        } catch (error) {
            console.error('Сатылымды жою қатесі:', error);
            alert('Жүйелік қате!');
        }
    }
}

// Шығынды жою
async function deleteExpense(id) {
    if (confirm('Бұл шығынды жойғыңыз келе ме?')) {
        try {
            const response = await fetch(`/api/expenses/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadExpenses();
                alert('Шығын сәтті жойылды!');
            } else {
                alert('Шығынды жою қатесі!');
            }
        } catch (error) {
            console.error('Шығынды жою қатесі:', error);
            alert('Жүйелік қате!');
        }
    }
}

// Қаржылық есепті жасау
function generateFinancialReport() {
    alert('Қаржылық есеп жасалып жатыр...');
    
    // Есепті көрсету
    const reportDiv = document.createElement('div');
    reportDiv.className = 'alert alert-info mt-3';
    reportDiv.innerHTML = `
        <h5>Қаржылық есеп</h5>
        <p>Есеп PDF форматында дайындалуда...</p>
        <p>Есеп келесі ақпаратты қамтуы мүмкін:</p>
        <ul>
            <li>Айлық табыс және шығындар</li>
            <li>Мастерлердің өнімділігі</li>
            <li>Сатылымдардың динамикасы</li>
            <li>Клиенттер статистикасы</li>
            <li>Көліктердің қолжетімділігі</li>
        </ul>
        <button class="btn btn-success btn-sm" onclick="downloadReport()">
            <i class="fas fa-download me-1"></i> Есепті жүктеу
        </button>
    `;
    
    const reportsTab = document.getElementById('reportsTab');
    reportsTab.appendChild(reportDiv);
}

function downloadReport() {
    alert('Есеп сіздің компьютеріңізге жүктелуде...');
}

// Мастерлерге арналған DELETE API жоқ болса, мынаны қосыңыз:
async function deleteMasterLegacy(id) {
    if (confirm('Бұл мастерді жойғыңыз келе ме?')) {
        alert(`Мастер жойылды (серверде DELETE әдісі қажет): ${id}`);
        loadMasters();
    }
}