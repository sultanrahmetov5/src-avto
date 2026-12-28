// SRC Avto: серверсіз демо нұсқа.
// server.js ішіндегі API осы жерде браузерде орындалады, деректер localStorage-та сақталады.
(function () {
  const KEY = 'srcavto-demo-v2';
  const SEED = {"cars": [{"id": 1, "brand": "Kia", "model": "K8", "year": 2024, "engine": "3.5L V6 Gamma II", "price": 23990000, "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Kia_K8_GL3_Snow_White_Pearl_%2811%29_%28cropped%29.jpg/1280px-Kia_K8_GL3_Snow_White_Pearl_%2811%29_%28cropped%29.jpg", "color": "Ақ перламутр", "available": true, "description": "Жаңа дәуірдің премиум седаны", "features": ["Автоматты беріліс", "Жеңілдетілген басқару", "Премиум салон", "Жылыту орны"]}, {"id": 2, "brand": "Kia", "model": "Sportage", "year": 2023, "engine": "2.0L Nu", "price": 15590000, "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/2023_Kia_Sportage_%28NQ5%29_in_White%2C_front_left.jpg/1280px-2023_Kia_Sportage_%28NQ5%29_in_White%2C_front_left.jpg", "color": "Ақ", "available": true, "description": "Компактті SUV", "features": ["Жеңілдетілген басқару", "Көпфункционалды руль", "Жылыту орны", "Камера артқа"]}, {"id": 3, "brand": "Kia", "model": "K5", "year": 2023, "engine": "2.5L Theta III", "price": 15590000, "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/2021_Kia_K5_GT-Line%2C_front_left%2C_09-09-2023.jpg/1280px-2021_Kia_K5_GT-Line%2C_front_left%2C_09-09-2023.jpg", "color": "Сұр", "available": true, "description": "Бизнес-класс седаны", "features": ["Автоматты беріліс", "Премиум саунд жүйе", "Жылыту орны", "Камера артқа"]}, {"id": 4, "brand": "Kia", "model": "Seltos", "year": 2023, "engine": "2.0L Nu", "price": 13590000, "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Kia_Seltos_%E2%80%93_Front_%28Two-tone%29.png/1280px-Kia_Seltos_%E2%80%93_Front_%28Two-tone%29.png", "color": "Ақ", "available": true, "description": "Компактті кроссовер", "features": ["Жеңілдетілген басқару", "Жылыту орны", "Камера артқа", "Bluetooth"]}, {"id": 5, "brand": "Kia", "model": "EV9", "year": 2024, "engine": "Электр 99.8 кВт/сағ", "price": 44090000, "image": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/2024_Kia_EV9%2C_front_11.15.24.jpg/1280px-2024_Kia_EV9%2C_front_11.15.24.jpg", "color": "Ақ", "available": true, "description": "Электрлік флагман SUV", "features": ["Электр қозғалтқыш", "Жеңілдетілген басқару", "Автономды жүргізу", "Телематика"]}], "clients": [{"id": 1, "name": "Айдана", "phone": "87001234567", "email": "aidana@example.com", "registrationDate": "2024-01-15"}, {"id": 2, "name": "Ержан", "phone": "87007654321", "email": "erzhan@example.com", "registrationDate": "2024-01-20"}, {"id": 3, "name": "Аслан", "phone": "87005551234", "email": "aslan@example.com", "registrationDate": "2024-02-05"}], "sales": [{"id": 1, "carId": 2, "clientId": 1, "masterId": 1, "price": 15590000, "date": "2024-01-20", "paymentMethod": "Кредит", "status": "completed"}, {"id": 2, "carId": 3, "clientId": 2, "masterId": 2, "price": 15590000, "date": "2024-02-10", "paymentMethod": "Қолма-қол ақша", "status": "completed"}], "users": [{"id": 1, "username": "admin", "password": "admin123", "role": "admin"}], "masters": [{"id": 1, "name": "Арнұр", "position": "Бас сату менеджері", "phone": "87001112233", "email": "arnur@srcavto.kz", "monthlyTarget": 10, "specialization": "Премиум автомобильдер", "experience": "8 жыл", "salary": 500000, "hireDate": "2020-05-15"}, {"id": 2, "name": "Қуандық", "position": "Сату менеджері", "phone": "87002223344", "email": "kuandyk@srcavto.kz", "monthlyTarget": 8, "specialization": "Орта клас автомобильдер", "experience": "5 жыл", "salary": 400000, "hireDate": "2021-08-20"}, {"id": 3, "name": "Данияр", "position": "Сату кеңесшісі", "phone": "87003334455", "email": "daniyar@srcavto.kz", "monthlyTarget": 6, "specialization": "Электр автомобильдер", "experience": "3 жыл", "salary": 350000, "hireDate": "2022-03-10"}], "expenses": [{"id": 1, "category": "Жалақы", "description": "Мастерлердің жалақысы", "amount": 1250000, "date": "2024-01-31", "approvedBy": "admin"}, {"id": 2, "category": "Коммуналдық", "description": "Электр, су, газ", "amount": 350000, "date": "2024-01-25", "approvedBy": "admin"}, {"id": 3, "category": "Маркетинг", "description": "Жарнама және жарнамалық материалдар", "amount": 500000, "date": "2024-01-20", "approvedBy": "admin"}, {"id": 4, "category": "Аренда", "description": "Көшедегі үй-жайды жалға алу", "amount": 800000, "date": "2024-01-05", "approvedBy": "admin"}], "requests": [{"id": 1, "clientName": "Нұрлан", "clientPhone": "87009998877", "carModel": "Kia Sportage", "masterId": 1, "comments": "Сынақ жүргізуге қызығушылық", "date": "2024-02-15", "status": "new", "assignedTo": "Арнұр"}, {"id": 2, "clientName": "Мәдина", "clientPhone": "87008887766", "carModel": "Kia K5", "masterId": 2, "comments": "Кредит бойынша ақпарат қажет", "date": "2024-02-18", "status": "processing", "assignedTo": "Қуандық"}], "companyStats": {"monthlyRevenue": [{"month": "Қаңтар", "revenue": 31180000}, {"month": "Ақпан", "revenue": 28500000}, {"month": "Наурыз", "revenue": 32000000}], "expensesByCategory": [{"category": "Жалақы", "amount": 1250000}, {"category": "Коммуналдық", "amount": 350000}, {"category": "Маркетинг", "amount": 500000}, {"category": "Аренда", "amount": 800000}], "profitLoss": [{"month": "Қаңтар", "profit": 4500000}, {"month": "Ақпан", "profit": 5200000}, {"month": "Наурыз", "profit": 3800000}]}};
  const clone = o => JSON.parse(JSON.stringify(o));
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || clone(SEED); } catch (e) { data = clone(SEED); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const today = () => new Date().toISOString().split('T')[0];
  const byId = (list, id) => data[list].find(x => x.id === Number(id));
  const required = { cars: ['brand', 'model', 'year', 'engine', 'price'], clients: ['name', 'phone'], sales: ['carId', 'clientId', 'price', 'masterId'], expenses: ['category', 'amount'], masters: ['name'], requests: [] };

  function salesOf(masterId) {
    const now = new Date();
    const all = data.sales.filter(s => s.masterId === masterId);
    const monthly = all.filter(s => { const t = new Date(s.date); return t.getMonth() === now.getMonth() && t.getFullYear() === now.getFullYear(); });
    return { all, monthly };
  }

  function statistics() {
    const sum = (list, key) => list.reduce((a, x) => a + Number(x[key] || 0), 0);
    const totalRevenue = sum(data.sales, 'price'), totalExpenses = sum(data.expenses, 'amount');
    const named = s => { const c = byId('cars', s.carId) || {}; return { carBrand: c.brand || 'Белгісіз', carModel: c.model || 'Белгісіз' }; };
    const counts = {};
    data.sales.forEach(s => { const c = byId('cars', s.carId); if (c) { const k = c.id; counts[k] = counts[k] || { brand: c.brand, model: c.model, salesCount: 0 }; counts[k].salesCount++; } });
    return {
      totalCars: data.cars.length, soldCars: data.sales.length, availableCars: data.cars.filter(c => c.available).length,
      totalClients: data.clients.length, totalRevenue, totalExpenses, netProfit: totalRevenue - totalExpenses,
      recentSales: data.sales.slice(-5).map(s => ({ id: s.id, ...named(s), price: s.price, date: s.date })),
      topSellingCars: Object.values(counts).sort((a, b) => b.salesCount - a.salesCount).slice(0, 5),
      masterPerformance: data.masters.map(m => {
        const s = salesOf(m.id), target = m.monthlyTarget || 0;
        return { id: m.id, name: m.name, position: m.position, totalSales: s.all.length, monthlySales: s.monthly.length, monthlyTarget: target, achievement: target ? Math.round(s.monthly.length / target * 100) : 0 };
      }),
      expensesByCategory: data.expenses.map(e => ({ category: e.category, amount: e.amount })),
      monthlyStats: data.companyStats
    };
  }

  function handle(method, path, body) {
    const [, , name, id, sub] = path.split('/');
    if (name === 'login') {
      const u = data.users.find(x => x.username === body.username && x.password === body.password);
      return u ? reply({ success: true, user: { id: u.id, username: u.username, role: u.role } }) : reply({ success: false, error: 'Қате логин немесе құпия сөз' }, 401);
    }
    if (name === 'statistics') return reply(statistics());
    if (name === 'company') return reply(data.companyStats);
    if (name === 'sales-details') return reply(data.sales.map(s => {
      const c = byId('cars', s.carId) || {}, k = byId('clients', s.clientId) || {}, m = byId('masters', s.masterId) || {}, no = 'Белгісіз';
      return { ...s, carBrand: c.brand || no, carModel: c.model || no, clientName: k.name || no, clientPhone: k.phone || no, masterName: m.name || no };
    }));
    if (!(name in required)) return reply({ error: 'Табылмады' }, 404);
    if (name === 'masters' && sub === 'sales') {
      const s = salesOf(Number(id));
      return reply({ totalSales: s.all.length, monthlySales: s.monthly.length, totalRevenue: s.all.reduce((a, x) => a + x.price, 0), sales: s.all.slice(0, 10) });
    }
    if (method === 'GET') { if (!id) return reply(data[name]); const x = byId(name, id); return x ? reply(x) : reply({ error: 'Табылмады' }, 404); }
    if (method === 'POST') {
      if (required[name].some(k => !body[k])) return reply({ error: 'Барлық міндетті өрістерді толтырыңыз' }, 400);
      const item = { ...body, id: Date.now() };
      if (name === 'cars') item.available = true;
      if (name === 'sales') { item.date = today(); const c = byId('cars', item.carId); if (c) c.available = false; }
      if (name === 'expenses') item.date = item.date || today();
      if (name === 'requests') { item.status = 'new'; item.date = new Date().toISOString(); }
      data[name].push(item); save(); return reply(item, 201);
    }
    if (method === 'PUT') { const x = byId(name, id); if (!x) return reply({ error: 'Табылмады' }, 404); Object.assign(x, body, { id: x.id }); save(); return reply(x); }
    if (method === 'DELETE') { data[name] = data[name].filter(x => x.id !== Number(id)); save(); return reply({ success: true }); }
    return reply({ error: 'Қолдау жоқ' }, 405);
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opt = {}) => {
    if (typeof url !== 'string' || !url.startsWith('/api/')) return realFetch(url, opt);
    return handle((opt.method || 'GET').toUpperCase(), url.split('?')[0], opt.body ? JSON.parse(opt.body) : {});
  };

  // Сурет ашылмаса, орнына көліктің аты жазылған сурет тұрады.
  window.demoImage = text => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#eceff2"/><text x="400" y="245" font-family="Arial,sans-serif" font-size="54" font-weight="700" fill="#5b6470" text-anchor="middle">${text.replace(/[<&>]/g, '')}</text></svg>`);
  document.addEventListener('error', e => {
    const t = e.target;
    if (t.tagName === 'IMG' && !t.dataset.fallback) { t.dataset.fallback = 1; t.src = demoImage(t.alt || 'SRC Avto'); }
  }, true);

  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.style.cssText = 'background:#1d2229;color:#fff;font:14px/1.5 Arial,sans-serif;text-align:center;padding:9px 16px';
    bar.textContent = 'Демо-проект. Автосалон вымышленный, данные тестовые. Автор: Султан Рахметов. ';
    const a = document.createElement('a'); a.href = 'credits.html'; a.textContent = 'Авторы фото'; a.style.color = '#fff'; bar.append(a);
    document.body.append(bar);
  });
})();
