/**
 * Admin dashboard logic: tabs, stats, product CRUD, orders.
 * Data is stored in localStorage so changes persist in this browser.
 */
const ADMIN_PRODUCTS_KEY = 'aura_admin_products';
const ADMIN_ORDERS_KEY = 'aura_admin_orders';

// Starter catalog used the first time the admin loads
const SEED_PRODUCTS = [
    { id: 'sh-1', portion: 'shoes', title: 'Verona Suede Penny Loafers', pricePKR: 8500, rating: 4.8, description: 'Hand-stitched Italian suede loafers.', image: '' },
    { id: 'sh-2', portion: 'shoes', title: 'Aurelia Crystal Block Heels', pricePKR: 11200, rating: 4.9, description: 'Champagne-gold heels with crystal straps.', image: '' },
    { id: 'cl-1', portion: 'clothes', title: 'Ivory Silk Embroidered 3-Piece Suit', pricePKR: 16500, rating: 4.9, description: 'Raw-silk tunic with tonal embroidery.', image: '' },
    { id: 'cl-5', portion: 'clothes', title: 'Pakistani Lawn Kameez & Cambric Shalwar', pricePKR: 5400, rating: 4.8, description: 'Breezy printed lawn kameez.', image: '' },
    { id: 'lj-1', portion: 'light-jewellery', title: 'Dainty 18K Gold Solitaire Pendant Chain', pricePKR: 4200, rating: 4.9, description: 'Featherlight chain with solitaire pendant.', image: '' },
    { id: 'hj-1', portion: 'heavy-jewellery', title: 'Maharani Jadau Kundan Bridal Choker Set', pricePKR: 48500, rating: 5.0, description: 'Regal kundan choker with jhumkas.', image: '' }
];

const SEED_ORDERS = [
    { id: 'AUR-1001', customer: 'Ayesha Khan', phone: '+92 300 1234567', total: 16500, status: 'pending', date: '2026-01-12' },
    { id: 'AUR-1002', customer: 'Hira Malik', phone: '+92 321 7654321', total: 21500, status: 'shipped', date: '2026-01-13' },
    { id: 'AUR-1003', customer: 'Sana Iqbal', phone: '+92 333 1122334', total: 4200, status: 'delivered', date: '2026-01-14' }
];

let products = loadData(ADMIN_PRODUCTS_KEY, SEED_PRODUCTS);
let orders = loadData(ADMIN_ORDERS_KEY, SEED_ORDERS);

function loadData(key, fallback) {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(saved)) return saved;
    } catch (e) { /* ignore */ }
    localStorage.setItem(key, JSON.stringify(fallback));
    return [...fallback];
}

function saveData() {
    localStorage.setItem(ADMIN_PRODUCTS_KEY, JSON.stringify(products));
    localStorage.setItem(ADMIN_ORDERS_KEY, JSON.stringify(orders));
}

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatPKR(n) {
    return 'Rs. ' + Number(n).toLocaleString('en-PK');
}

function portionLabel(p) {
    return { shoes: 'Shoes', clothes: 'Clothes', 'light-jewellery': 'Light Jewellery', 'heavy-jewellery': 'Heavy Jewellery' }[p] || p;
}

function refreshIcons() {
    if (window.lucide) lucide.createIcons();
}

function showToast(message) {
    const t = document.getElementById('toast');
    t.textContent = message;
    t.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add('hidden'), 2400);
}

// ---------- Tabs ----------
const TAB_TITLES = { overview: 'Overview', products: 'Products', orders: 'Orders' };

function switchTab(name) {
    document.querySelectorAll('.admin-tab').forEach(s => s.classList.add('hidden'));
    document.getElementById('tab-' + name).classList.remove('hidden');
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.mobile-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.getElementById('page-title').textContent = TAB_TITLES[name];
    refreshIcons();
}

// ---------- Overview ----------
function renderOverview() {
    document.getElementById('stat-products').textContent = products.length;
    document.getElementById('stat-orders').textContent = orders.length;
    document.getElementById('stat-pending').textContent = orders.filter(o => o.status === 'pending').length;
    const revenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
    document.getElementById('stat-revenue').textContent = formatPKR(revenue);

    const recent = orders.slice(-4).reverse();
    document.getElementById('recent-orders').innerHTML = recent.length
        ? recent.map(o => `
            <div class="flex items-center justify-between p-3.5 rounded-xl bg-stone-50 border border-stone-200/70">
                <div>
                    <p class="text-sm font-semibold text-obsidian">${esc(o.customer)}</p>
                    <p class="text-xs text-stone-500">${esc(o.id)} • ${esc(o.date)}</p>
                </div>
                <div class="text-right">
                    <p class="text-sm font-bold text-obsidian">${formatPKR(o.total)}</p>
                    ${statusPill(o.status)}
                </div>
            </div>`).join('')
        : '<p class="text-sm text-stone-500">No orders yet.</p>';
}

function statusPill(status) {
    return `<span class="pill pill-${esc(status)} mt-1">${esc(status.charAt(0).toUpperCase() + status.slice(1))}</span>`;
}

// ---------- Products ----------
function renderProducts() {
    const q = document.getElementById('product-search').value.trim().toLowerCase();
    const list = products.filter(p => p.title.toLowerCase().includes(q) || p.portion.includes(q));

    document.getElementById('product-rows').innerHTML = list.length
        ? list.map(p => `
            <tr>
                <td class="px-5 py-3.5">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                            ${p.image ? `<img src="${esc(p.image)}" alt="" class="w-full h-full object-cover" onerror="this.style.display='none'">` : ''}
                        </div>
                        <span class="font-semibold text-obsidian line-clamp-1">${esc(p.title)}</span>
                    </div>
                </td>
                <td class="px-5 py-3.5 text-stone-600">${esc(portionLabel(p.portion))}</td>
                <td class="px-5 py-3.5 font-semibold text-obsidian">${formatPKR(p.pricePKR)}</td>
                <td class="px-5 py-3.5 text-stone-600">${Number(p.rating).toFixed(1)}</td>
                <td class="px-5 py-3.5 text-right whitespace-nowrap">
                    <button data-edit="${esc(p.id)}" class="p-2 rounded-lg hover:bg-stone-100 text-stone-600" title="Edit"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                    <button data-delete="${esc(p.id)}" class="p-2 rounded-lg hover:bg-rose-50 text-rose-600" title="Delete"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                </td>
            </tr>`).join('')
        : '<tr><td colspan="5" class="px-5 py-8 text-center text-stone-500">No products found.</td></tr>';
    refreshIcons();
}

function openProductModal(product = null) {
    document.getElementById('product-modal-title').textContent = product ? 'Edit Product' : 'Add Product';
    document.getElementById('pf-id').value = product ? product.id : '';
    document.getElementById('pf-title').value = product ? product.title : '';
    document.getElementById('pf-portion').value = product ? product.portion : 'shoes';
    document.getElementById('pf-price').value = product ? product.pricePKR : '';
    document.getElementById('pf-image').value = product ? product.image : '';
    document.getElementById('pf-description').value = product ? product.description : '';
    const modal = document.getElementById('product-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function saveProductFromForm(e) {
    e.preventDefault();
    const id = document.getElementById('pf-id').value;
    const data = {
        title: document.getElementById('pf-title').value.trim(),
        portion: document.getElementById('pf-portion').value,
        pricePKR: Number(document.getElementById('pf-price').value),
        image: document.getElementById('pf-image').value.trim(),
        description: document.getElementById('pf-description').value.trim(),
    };

    if (id) {
        const idx = products.findIndex(p => p.id === id);
        if (idx !== -1) products[idx] = { ...products[idx], ...data };
        showToast('Product updated');
    } else {
        products.push({ id: 'p-' + Date.now(), rating: 4.5, ...data });
        showToast('Product added');
    }

    saveData();
    closeProductModal();
    renderProducts();
    renderOverview();
}

function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    products = products.filter(p => p.id !== id);
    saveData();
    renderProducts();
    renderOverview();
    showToast('Product deleted');
}

// ---------- Orders ----------
const ORDER_FLOW = { pending: 'shipped', shipped: 'delivered', delivered: null };

function renderOrders() {
    document.getElementById('order-rows').innerHTML = orders.map(o => {
        const next = ORDER_FLOW[o.status];
        const action = next
            ? `<button data-advance="${esc(o.id)}" class="px-3 py-1.5 rounded-lg bg-obsidian text-white text-xs font-semibold hover:bg-brand-700">Mark ${esc(next)}</button>`
            : `<span class="text-xs text-stone-400">Completed</span>`;
        return `
            <tr>
                <td class="px-5 py-3.5 font-mono text-xs font-semibold text-obsidian">${esc(o.id)}</td>
                <td class="px-5 py-3.5">
                    <p class="font-semibold text-obsidian">${esc(o.customer)}</p>
                    <p class="text-xs text-stone-500">${esc(o.phone)}</p>
                </td>
                <td class="px-5 py-3.5 font-semibold text-obsidian">${formatPKR(o.total)}</td>
                <td class="px-5 py-3.5">${statusPill(o.status)}</td>
                <td class="px-5 py-3.5 text-right">${action}</td>
            </tr>`;
    }).join('') || '<tr><td colspan="5" class="px-5 py-8 text-center text-stone-500">No orders yet.</td></tr>';
    refreshIcons();
}

function advanceOrder(id) {
    const order = orders.find(o => o.id === id);
    if (!order || !ORDER_FLOW[order.status]) return;
    order.status = ORDER_FLOW[order.status];
    saveData();
    renderOrders();
    renderOverview();
    showToast(`Order ${id} marked ${order.status}`);
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
    AdminAuth.requireLogin();

    const session = AdminAuth.getSession();
    document.getElementById('admin-name').textContent = session.username;

    // Tabs (desktop sidebar + mobile pills)
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Logout
    ['logout-btn-desktop', 'logout-btn-mobile'].forEach(id => {
        document.getElementById(id).addEventListener('click', () => {
            AdminAuth.logout();
            window.location.href = 'login.html';
        });
    });

    // Product list actions (delegated)
    document.getElementById('product-rows').addEventListener('click', (e) => {
        const edit = e.target.closest('[data-edit]');
        if (edit) return openProductModal(products.find(p => p.id === edit.dataset.edit));
        const del = e.target.closest('[data-delete]');
        if (del) deleteProduct(del.dataset.delete);
    });

    // Order actions (delegated)
    document.getElementById('order-rows').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-advance]');
        if (btn) advanceOrder(btn.dataset.advance);
    });

    // Product search and modal
    document.getElementById('product-search').addEventListener('input', renderProducts);
    document.getElementById('open-add-product').addEventListener('click', () => openProductModal());
    document.getElementById('close-product-modal').addEventListener('click', closeProductModal);
    document.getElementById('cancel-product').addEventListener('click', closeProductModal);
    document.getElementById('product-form').addEventListener('submit', saveProductFromForm);

    renderOverview();
    renderProducts();
    renderOrders();
    switchTab('overview');
});