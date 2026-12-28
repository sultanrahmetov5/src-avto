// ===== Жалпы функциялар =====

// Валютаны форматтау
function formatCurrency(amount) {
    return new Intl.NumberFormat('kk-KZ', {
        style: 'currency',
        currency: 'KZT',
        minimumFractionDigits: 0
    }).format(amount);
}

// Хабарландыру көрсету
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Стильдерді қосу
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        }
        
        .notification-content {
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            min-width: 300px;
            box-shadow: 0 3px 10px rgba(0,0,0,0.2);
        }
        
        .notification-content button {
            background: none;
            border: none;
            color: white;
            font-size: 20px;
            cursor: pointer;
            margin-left: 15px;
        }
        
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(notification);
    
    // 5 секундтан кейін автоматты түрде жою
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// ===== Клиенттерді жүктеу =====
async function loadClients() {
    try {
        const res = await fetch("/api/clients");
        const clients = await res.json();

        const tbody = document.querySelector("#clientsTable tbody");
        if (!tbody) return; // Егер бұл бет емес болса — шығамыз
        tbody.innerHTML = "";

        clients.forEach(c => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${c.id}</td>
                <td>${c.name}</td>
                <td>${c.phone}</td>
                <td>
                    <button class="btn-small" onclick="editClient(${c.id})">Өзгерту</button>
                    <button class="btn-small btn-danger" onclick="deleteClient(${c.id})">Жою</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error("Клиенттерді жүктеу қатесі:", err);
        showNotification("Клиенттерді жүктеу қатесі", "error");
    }
}

// ===== Жаңа клиент қосу =====
const addClientForm = document.querySelector("#addClientForm");
if (addClientForm) {
    addClientForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.querySelector("#name").value.trim();
        const phone = document.querySelector("#phone").value.trim();
        if (!name || !phone) {
            showNotification("Барлық өрістерді толтырыңыз!", "error");
            return;
        }

        const newClient = { name, phone };

        try {
            const res = await fetch("/api/clients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newClient),
            });

            if (res.ok) {
                document.querySelector("#name").value = "";
                document.querySelector("#phone").value = "";
                await loadClients(); // ✅ бірден қайта жүктеу
                showNotification("Клиент сәтті қосылды!", "success");
            } else {
                showNotification("Қате: клиент сақталмады!", "error");
            }
        } catch (err) {
            console.error("Қате:", err);
            showNotification("Жүйелік қате орын алды", "error");
        }
    });
}

// ===== Көліктерді жүктеу =====
async function loadCarsForSelection() {
    try {
        const res = await fetch("/api/cars");
        const cars = await res.json();
        
        const selectElement = document.querySelector("#carModel");
        if (!selectElement) return;
        
        selectElement.innerHTML = '<option value="">Көлік таңдаңыз</option>';
        
        cars.filter(car => car.available).forEach(car => {
            const option = document.createElement("option");
            option.value = car.model;
            option.textContent = `${car.brand} ${car.model} (${car.year})`;
            selectElement.appendChild(option);
        });
    } catch (err) {
        console.error("Көліктерді жүктеу қатесі:", err);
    }
}

// ===== Мастерлерді жүктеу =====
async function loadMastersForSelection() {
    try {
        const res = await fetch("/api/masters");
        const masters = await res.json();
        
        const selectElement = document.querySelector("#preferredMaster");
        if (!selectElement) return;
        
        selectElement.innerHTML = '<option value="">Мастер таңдаңыз</option>';
        
        masters.forEach(master => {
            const option = document.createElement("option");
            option.value = master.id;
            option.textContent = `${master.name} - ${master.position}`;
            selectElement.appendChild(option);
        });
    } catch (err) {
        console.error("Мастерлерді жүктеу қатесі:", err);
    }
}

// ===== Клиентті өзгерту =====
async function editClient(id) {
    const newName = prompt("Жаңа атын енгізіңіз:");
    if (!newName) return;
    
    const newPhone = prompt("Жаңа телефон нөмірін енгізіңіз:");
    if (!newPhone) return;
    
    try {
        const res = await fetch(`/api/clients/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newName, phone: newPhone })
        });
        
        if (res.ok) {
            await loadClients();
            showNotification("Клиент сәтті өзгертілді!", "success");
        } else {
            showNotification("Клиентті өзгерту қатесі!", "error");
        }
    } catch (err) {
        console.error("Қате:", err);
        showNotification("Жүйелік қате орын алды", "error");
    }
}

// ===== Клиентті жою =====
async function deleteClient(id) {
    if (!confirm("Бұл клиентті жойғыңыз келе ме?")) return;
    
    try {
        const res = await fetch(`/api/clients/${id}`, {
            method: "DELETE"
        });
        
        if (res.ok) {
            await loadClients();
            showNotification("Клиент сәтті жойылды!", "success");
        } else {
            showNotification("Клиентті жою қатесі!", "error");
        }
    } catch (err) {
        console.error("Қате:", err);
        showNotification("Жүйелік қате орын алды", "error");
    }
}

// ===== Заявка формасын басқару =====
const requestForm = document.querySelector("#requestForm");
if (requestForm) {
    // Көліктер мен мастерлерді жүктеу
    loadCarsForSelection();
    loadMastersForSelection();
    
    requestForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const name = document.querySelector("#clientName").value.trim();
        const phone = document.querySelector("#clientPhone").value.trim();
        const carModel = document.querySelector("#carModel").value;
        const masterId = document.querySelector("#preferredMaster").value;
        const comments = document.querySelector("#comments").value.trim();
        
        if (!name || !phone || !carModel) {
            showNotification("Барлық міндетті өрістерді толтырыңыз!", "error");
            return;
        }
        
        const requestData = {
            name,
            phone,
            carModel,
            masterId: masterId || null,
            comments: comments || "",
            date: new Date().toISOString()
        };
        
        try {
            // Алдымен клиентті сақтау
            const clientRes = await fetch("/api/clients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, phone })
            });
            
            if (!clientRes.ok) {
                throw new Error("Клиентті сақтау қатесі");
            }
            
            // Заявканы сақтау
            const requestRes = await fetch("/api/requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestData)
            });
            
            if (requestRes.ok) {
                showNotification("Заявкаңыз сәтті қабылданды! Мастер сізбен жақын арада байланысады.", "success");
                requestForm.reset();
                
                // Мастерге хабарлама жіберу (мысал)
                if (masterId) {
                    notifyMaster(masterId, name, carModel);
                }
            } else {
                showNotification("Заявканы сақтау қатесі!", "error");
            }
        } catch (err) {
            console.error("Қате:", err);
            showNotification("Жүйелік қате орын алды", "error");
        }
    });
}

// ===== Мастерге хабарлама жіберу =====
async function notifyMaster(masterId, clientName, carModel) {
    try {
        const res = await fetch("/api/masters/" + masterId + "/notify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                clientName,
                carModel,
                timestamp: new Date().toISOString()
            })
        });
        
        if (res.ok) {
            console.log("Мастерге хабарлама жіберілді");
        }
    } catch (err) {
        console.error("Хабарлама жіберу қатесі:", err);
    }
}

// ===== Статистиканы жүктеу =====
async function loadStatistics() {
    try {
        const res = await fetch("/api/statistics");
        const stats = await res.json();
        
        const statsElement = document.querySelector("#statsContent");
        if (!statsElement) return;
        
        statsElement.innerHTML = `
            <div class="stat-item">
                <h3>${stats.totalCars}</h3>
                <p>Барлық көліктер</p>
            </div>
            <div class="stat-item">
                <h3>${stats.soldCars}</h3>
                <p>Сатылған көліктер</p>
            </div>
            <div class="stat-item">
                <h3>${stats.availableCars || (stats.totalCars - stats.soldCars)}</h3>
                <p>Қолжетімді көліктер</p>
            </div>
            <div class="stat-item">
                <h3>${stats.totalClients}</h3>
                <p>Барлық клиенттер</p>
            </div>
            <div class="stat-item revenue">
                <h3>${formatCurrency(stats.totalRevenue)}</h3>
                <p>Жалпы табыс</p>
            </div>
        `;
    } catch (err) {
        console.error("Статистиканы жүктеу қатесі:", err);
    }
}

// ===== Сатылымдарды жүктеу =====
async function loadSales() {
    try {
        const res = await fetch("/api/sales-details");
        const sales = await res.json();
        
        const tbody = document.querySelector("#salesList");
        if (!tbody) return;
        tbody.innerHTML = "";
        
        if (sales.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6">Сатылымдар жоқ</td></tr>`;
            return;
        }
        
        sales.forEach(sale => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${sale.id}</td>
                <td>${sale.carBrand} ${sale.carModel}</td>
                <td>${sale.clientName}</td>
                <td>${sale.clientPhone}</td>
                <td>${formatCurrency(sale.price)}</td>
                <td>${sale.date}</td>
            `;
            tbody.appendChild(row);
        });
    } catch (err) {
        console.error("Сатылымдарды жүктеу қатесі:", err);
    }
}

// ===== Бет жүктелгенде автоматты жүктеу =====
document.addEventListener("DOMContentLoaded", () => {
    // Клиенттерді жүктеу (егер клиенттер беті болса)
    if (document.querySelector("#clientsTable")) {
        loadClients();
    }
    
    // Статистиканы жүктеу (егер статистика беті болса)
    if (document.querySelector("#statsContent")) {
        loadStatistics();
        loadSales();
    }
    
    // Кіру формасын басқару (егер бар болса)
    const loginForm = document.querySelector("#loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const username = document.querySelector("#username").value;
            const password = document.querySelector("#password").value;
            
            try {
                const res = await fetch("/api/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ username, password })
                });
                
                const data = await res.json();
                
                if (data.success) {
                    localStorage.setItem("adminToken", data.token);
                    window.location.href = "admin.html";
                } else {
                    showNotification("Қате логин немесе құпия сөз!", "error");
                }
            } catch (err) {
                console.error("Кіру қатесі:", err);
                showNotification("Жүйелік қате орын алды", "error");
            }
        });
    }
    
    // Кіру статусын тексеру
    const adminToken = localStorage.getItem("adminToken");
    if (adminToken && window.location.pathname.includes("admin.html")) {
        // Админ бетінде тұрсақ, токенді тексеру
        verifyAdminToken(adminToken);
    }
});

// ===== Админ токенін тексеру =====
async function verifyAdminToken(token) {
    try {
        const res = await fetch("/api/verify-token", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        if (!res.ok) {
            localStorage.removeItem("adminToken");
            window.location.href = "index.html";
        }
    } catch (err) {
        console.error("Токенді тексеру қатесі:", err);
        localStorage.removeItem("adminToken");
        window.location.href = "index.html";
    }
}

// ===== Шығу функциясы =====
function logout() {
    localStorage.removeItem("adminToken");
    window.location.href = "index.html";
}

// ===== Қосымша стильдер =====
const additionalStyles = `
    .btn-small {
        padding: 5px 10px;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 3px;
        cursor: pointer;
        font-size: 12px;
        margin: 0 2px;
    }
    
    .btn-small:hover {
        background: #0056b3;
    }
    
    .btn-danger {
        background: #dc3545;
    }
    
    .btn-danger:hover {
        background: #c82333;
    }
    
    .statistics {
        background: #f8f9fa;
        padding: 20px;
        border-radius: 10px;
        margin: 20px 0;
    }
    
    .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
        margin-top: 15px;
    }
    
    .stat-item {
        background: white;
        padding: 15px;
        border-radius: 8px;
        text-align: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .stat-item h3 {
        margin: 0;
        color: #2c3e50;
        font-size: 1.5em;
    }
    
    .stat-item.revenue h3 {
        color: #27ae60;
    }
    
    .sales-section, .top-cars {
        margin: 30px 0;
    }
    
    .top-cars-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 15px;
        margin-top: 15px;
    }
    
    .top-car-item {
        background: #e8f4fd;
        padding: 15px;
        border-radius: 8px;
        border-left: 4px solid #3498db;
    }
    
    table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 15px;
    }
    
    th, td {
        padding: 12px;
        text-align: left;
        border-bottom: 1px solid #ddd;
    }
    
    th {
        background: #34495e;
        color: white;
    }
`;

// Стильдерді қосу
const styleElement = document.createElement('style');
styleElement.textContent = additionalStyles;
document.head.appendChild(styleElement);