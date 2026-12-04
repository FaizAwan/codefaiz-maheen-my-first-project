/**
 * Admin dashboard: tabs, overview stats, full order management (view, edit,
 * add, delete, change status) and product management.
 * Reads and writes data through StoreData so changes show on the storefront.
 */

// ---------- Helpers ----------
const STATUS_FLOW = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

function esc(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatPKR(n) {
    return 'Rs. ' + Number(n || 0).toLocaleString('en-PK');
}

function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return iso || '';
    return d.toLocaleString('en-PK', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

// Convert ISO string to value for <input type="datetime-local">
function toLocalInput(iso) {
    const d = new Date(iso || Date.now());
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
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

function statusPill(status) {
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    return `<span class="pill pill-${esc(status)}">${esc(label)}</span>`;
}

function portionLabel(p) {
    return StoreData.PORTION_LABELS[p] || p;
}

// ---------- Tabs ----------
const TAB_INFO = {
    overview: { title: 'Overview', subtitle: 'Business summary at a glance' },
    orders: { title: 'Orders', subtitle: 'View, edit and manage every customer order' },
    products: { title: 'Products', subtitle: 'Edit the storefront catalog' }
};

function switchTab(name) {
    document.querySelectorAll('.admin-tab').forEach(s => s.classList.add('hidden'));
    document.getElementById('tab-' + name).classList.remove('hidden');
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.mobile-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    document.getElementById('page-title').textContent = TAB_INFO[name].title;
    document.getElementById('page-subtitle').textContent = TAB_INFO[name].subtitle;
    refreshIcons();
}

// ---------- Overview ----------
function renderOverview() {
    const orders = StoreData.getOrders();
    const products = StoreData.getProducts();
    const active = orders.filter(o => o.status !== 'cancelled');

    document.getElementById('stat-orders').textContent = orders.length;
    document.getElementById('stat-products').textContent = products.length;
    document.getElementById('stat-pending').textContent = orders.filter(o => o.status === 'pending').length;
    document.getElementById('stat-revenue').textContent = formatPKR(active.reduce((s, o) => s + Number(o.total), 0));

    const pendingCount = orders.filter(o => o.status === 'pending').length;
    const badge = document.getElementById('nav-pending-badge');
    badge.textContent = pendingCount;
    badge.classList.toggle('hidden', pendingCount === 0);

    const recent = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    document.getElementById('recent-orders').innerHTML = recent.length
        ? recent.map(o => `
            <button data-open-order="${esc(o.id)}" class="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200/70 transition-colors">
                <div class="min-w-0">
                    <p class="text-sm font-semibold text-obsidian truncate">${esc(o.customer)}</p>
                    <p class="text-xs text-stone-500">${esc(o.id)} • ${esc(formatDate(o.date))}</p>
                </div>
                <div class="text-right shrink-0">
                    <p class="text-sm font-bold text-obsidian">${formatPKR(o.total)}</p>
                    ${statusPill(o.status)}
                </div>
            </button>`).join('')
        : '<p class="text-sm text-stone-500">No orders yet.</p>';
}

// ---------- Orders list ----------
function getFilteredOrders() {
    const q = document.getElementById('order-search').value.trim().toLowerCase();
    const status = document.getElementById('order-status-filter').value;
    return StoreData.getOrders()
        .filter(o => status === 'all' || o.status === status)
        .filter(o => !q ||
            o.id.toLowerCase().includes(q) ||
            o.customer.toLowerCase().includes(q) ||
            String(o.phone).toLowerCase().includes(q))
        .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderOrders() {
    const list = getFilteredOrders();
    document.getElementById('order-rows').innerHTML = list.length
        ? list.map(o => {
            const itemCount = o.items.reduce((s, i) => s + Number(i.qty), 0);
            return `
            <tr>
                <td class="px-5 py-3.5">
                    <p class="font-mono text-xs font-bold text-obsidian">${esc(o.id)}</p>
                    <p class="text-[11px] text-stone-500">${esc(formatDate(o.date))}</p>
                </td>
                <td class="px-5 py-3.5">
                    <p class="font-semibold text-obsidian">${esc(o.customer)}</p>
                    <p class="text-xs text-stone-500">${esc(o.phone)}</p>
                </td>
                <td class="px-5 py-3.5 text-stone-600">${itemCount} item${itemCount === 1 ? '' : 's'}</td>
                <td class="px-5 py-3.5 font-semibold text-obsidian">${formatPKR(o.total)}</td>
                <td class="px-5 py-3.5">
                    <select data-status-select="${esc(o.id)}" class="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white outline-none focus:border-brand-500">
                        ${STATUS_FLOW.map(s => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
                    </select>
                </td>
                <td class="px-5 py-3.5 text-right whitespace-nowrap">
                    <button data-open-order="${esc(o.id)}" class="px-3 py-1.5 rounded-lg bg-obsidian text-white text-xs font-semibold hover:bg-brand-700 inline-flex items-center gap-1.5">
                        <i data-lucide="pencil" class="w-3.5 h-3.5"></i> Edit
                    </button>
                    <button data-delete-order="${esc(o.id)}" class="ml-1 p-2 rounded-lg hover:bg-rose-50 text-rose-600" title="Delete order">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </td>
            </tr>`;
        }).join('')
        : '<tr><td colspan="6" class="px-5 py-10 text-center text-stone-500">No orders match your search.</td></tr>';
    refreshIcons();
}

// Quick status change from the table
function changeOrderStatus(id, newStatus) {
    const orders = StoreData.getOrders();
    const order = orders.find(o => o.id === id);
    if (!order) return;
    order.status = newStatus;
    StoreData.saveOrders(orders);
    renderAll();
    showToast(`Order ${id} is now ${newStatus}`);
}

function deleteOrder(id) {
    if (!confirm(`Delete order ${id}? This cannot be undone.`)) return;
    StoreData.saveOrders(StoreData.getOrders().filter(o => o.id !== id));
    closeOrderModal();
    renderAll();
    showToast('Order deleted');
}

// ---------- Order modal (view / edit / create) ----------
let editingOrderId = null; // null = creating a new order

function itemRowHTML(item = {}, idx) {
    return `
        <div class="item-row" data-item-row>
            <div>
                <label class="field-label">Product</label>
                <select data-item-product class="field-input">
                    <option value="">Custom item</option>
                    ${StoreData.getProducts().map(p =>
                        `<option value="${esc(p.id)}" ${p.id === item.productId ? 'selected' : ''}>${esc(p.title)}</option>`
                    ).join('')}
                </select>
                <input data-item-title type="text" placeholder="Item name" value="${esc(item.title || '')}" class="field-input mt-2">
            </div>
            <div>
                <label class="field-label">Size / Spec</label>
                <input data-item-spec type="text" value="${esc(item.spec || '')}" class="field-input">
            </div>
            <div>
                <label class="field-label">Qty</label>
                <input data-item-qty type="number" min="1" value="${esc(item.qty || 1)}" class="field-input">
            </div>
            <div>
                <label class="field-label">Price (PKR)</label>
                <input data-item-price type="number" min="0" value="${esc(item.price || 0)}" class="field-input">
            </div>
            <button type="button" data-remove-item class="p-2 rounded-lg hover:bg-rose-50 text-rose-600 self-end justify-self-start sm:justify-self-center mb-0.5" title="Remove item">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        </div>`;
}

function addItemRow(item = {}) {
    const wrap = document.getElementById('of-items');
    wrap.insertAdjacentHTML('beforeend', itemRowHTML(item));
    refreshIcons();
}

function readItemsFromForm() {
    return [...document.querySelectorAll('[data-item-row]')].map(row => {
        const productId = row.querySelector('[data-item-product]').value;
        const product = StoreData.getProducts().find(p => p.id === productId);
        const title = row.querySelector('[data-item-title]').value.trim() || (product ? product.title : '');
        return {
            productId: productId || null,
            title,
            spec: row.querySelector('[data-item-spec]').value.trim(),
            qty: Math.max(1, Number(row.querySelector('[data-item-qty]').value) || 1),
            price: Math.max(0, Number(row.querySelector('[data-item-price]').value) || 0)
        };
    }).filter(i => i.title);
}

function calcTotalFromForm() {
    const items = readItemsFromForm();
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = Number(document.getElementById('of-shipping').value) || 0;
    return subtotal + shipping;
}

function openOrderModal(id = null) {
    editingOrderId = id;
    const order = id ? StoreData.getOrders().find(o => o.id === id) : null;

    document.getElementById('order-modal-title').textContent = order ? `Edit ${order.id}` : 'New Order';
    document.getElementById('of-original-id').value = order ? order.id : '';
    document.getElementById('of-id').value = order ? order.id : StoreData.nextOrderId();
    document.getElementById('of-status').value = order ? order.status : 'pending';
    document.getElementById('of-date').value = toLocalInput(order ? order.date : null);
    document.getElementById('of-customer').value = order ? order.customer : '';
    document.getElementById('of-phone').value = order ? order.phone : '';
    document.getElementById('of-address').value = order ? order.address : '';
    document.getElementById('of-shipping').value = order ? order.shipping : 0;
    document.getElementById('of-total').value = order ? order.total : 0;
    document.getElementById('of-notes').value = order ? order.notes : '';
    document.getElementById('delete-order-btn').classList.toggle('hidden', !order);

    document.getElementById('of-items').innerHTML = '';
    const items = order && order.items.length ? order.items : [{ qty: 1, price: 0 }];
    items.forEach(i => addItemRow(i));

    const modal = document.getElementById('order-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    refreshIcons();
}

function closeOrderModal() {
    const modal = document.getElementById('order-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function saveOrderFromForm(e) {
    e.preventDefault();
    const items = readItemsFromForm();
    if (items.length === 0) {
        showToast('Add at least one item');
        return;
    }

    const orders = StoreData.getOrders();
    const originalId = document.getElementById('of-original-id').value;
    const newId = document.getElementById('of-id').value.trim();

    // Prevent duplicate IDs
    if (orders.some(o => o.id === newId && o.id !== originalId)) {
        showToast('That order ID already exists');
        return;
    }

    const dateInput = document.getElementById('of-date').value;
    const data = {
        id: newId,
        date: dateInput ? new Date(dateInput).toISOString() : new Date().toISOString(),
        customer: document.getElementById('of-customer').value.trim(),
        phone: document.getElementById('of-phone').value.trim(),
        address: document.getElementById('of-address').value.trim(),
        items,
        shipping: Math.max(0, Number(document.getElementById('of-shipping').value) || 0),
        total: Math.max(0, Number(document.getElementById('of-total').value) || 0),
        status: document.getElementById('of-status').value,
        notes: document.getElementById('of-notes').value.trim()
    };

    if (originalId) {
        const idx = orders.findIndex(o => o.id === originalId);
        if (idx !== -1) orders[idx] = data;
        showToast('Order updated');
    } else {
        orders.push(data);
        showToast('Order created');
    }

    StoreData.saveOrders(orders);
    closeOrderModal();
    renderAll();
}

// ---------- Products ----------
function renderProducts() {
    const q = document.getElementById('product-search').value.trim().toLowerCase();
    const list = StoreData.getProducts().filter(p =>
        p.title.toLowerCase().includes(q) || p.portion.includes(q));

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
                <td class="px-5 py-3.5 text-stone-600">${Number(p.rating || 0).toFixed(1)}</td>
                <td class="px-5 py-3.5 text-right whitespace-nowrap">
                    <button data-edit-product="${esc(p.id)}" class="p-2 rounded-lg hover:bg-stone-100 text-stone-600" title="Edit"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                    <button data-delete-product="${esc(p.id)}" class="p-2 rounded-lg hover:bg-rose-50 text-rose-600" title="Delete"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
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
    document.getElementById('pf-badge').value = product ? (product.badge || '') : '';
    document.getElementById('pf-rating').value = product ? (product.rating || 4.5) : 4.5;
    document.getElementById('pf-image').value = product ? (product.image || '') : '';
    document.getElementById('pf-size-label').value = product ? (product.sizeLabel || '') : '';
    document.getElementById('pf-sizes').value = product ? (product.sizes || []).join(', ') : '';
    document.getElementById('pf-description').value = product ? (product.description || '') : '';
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
    const products = StoreData.getProducts();

    const data = {
        title: document.getElementById('pf-title').value.trim(),
        portion: document.getElementById('pf-portion').value,
        pricePKR: Math.max(0, Number(document.getElementById('pf-price').value) || 0),
        badge: document.getElementById('pf-badge').value.trim() || 'New',
        rating: Math.min(5, Math.max(0, Number(document.getElementById('pf-rating').value) || 4.5)),
        image: document.getElementById('pf-image').value.trim(),
        sizeLabel: document.getElementById('pf-size-label').value.trim() || 'Select Size',
        sizes: document.getElementById('pf-sizes').value.split(',').map(s => s.trim()).filter(Boolean),
        description: document.getElementById('pf-description').value.trim()
    };
    if (data.sizes.length === 0) data.sizes = ['Standard'];

    if (id) {
        const idx = products.findIndex(p => p.id === id);
        if (idx !== -1) products[idx] = { ...products[idx], ...data };
        showToast('Product updated');
    } else {
        products.push({ id: 'p-' + Date.now(), reviews: 0, ...data });
        showToast('Product added');
    }

    StoreData.saveProducts(products);
    closeProductModal();
    renderAll();
}

function deleteProduct(id) {
    if (!confirm('Delete this product from the store?')) return;
    StoreData.saveProducts(StoreData.getProducts().filter(p => p.id !== id));
    renderAll();
    showToast('Product deleted');
}

// ---------- Render everything ----------
function renderAll() {
    renderOverview();
    renderOrders();
    renderProducts();
    refreshIcons();
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
    AdminAuth.requireLogin();
    document.getElementById('admin-name').textContent = AdminAuth.getSession().username;

    // Tabs
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Logout + reset demo data
    ['logout-btn-desktop', 'logout-btn-mobile'].forEach(id => {
        document.getElementById(id).addEventListener('click', () => {
            AdminAuth.logout();
            window.location.href = 'login.html';
        });
    });
    document.getElementById('reset-data-btn').addEventListener('click', () => {
        if (!confirm('Reset all products and orders back to the demo data?')) return;
        StoreData.resetToDefaults();
        renderAll();
        showToast('Demo data restored');
    });

    // Order filters
    document.getElementById('order-search').addEventListener('input', renderOrders);
    document.getElementById('order-status-filter').addEventListener('change', renderOrders);

    // Order table: quick status change, edit, delete
    document.getElementById('order-rows').addEventListener('change', (e) => {
        const sel = e.target.closest('[data-status-select]');
        if (sel) changeOrderStatus(sel.dataset.statusSelect, sel.value);
    });
    document.getElementById('order-rows').addEventListener('click', (e) => {
        const edit = e.target.closest('[data-open-order]');
        if (edit) return openOrderModal(edit.dataset.openOrder);
        const del = e.target.closest('[data-delete-order]');
        if (del) deleteOrder(del.dataset.deleteOrder);
    });

    // Overview recent orders open the editor
    document.getElementById('recent-orders').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-open-order]');
        if (btn) openOrderModal(btn.dataset.openOrder);
    });

    // New order + modal controls
    document.getElementById('new-order-btn').addEventListener('click', () => openOrderModal(null));
    document.getElementById('close-order-modal').addEventListener('click', closeOrderModal);
    document.getElementById('cancel-order-btn').addEventListener('click', closeOrderModal);
    document.getElementById('add-item-row').addEventListener('click', () => addItemRow({ qty: 1, price: 0 }));
    document.getElementById('recalc-total').addEventListener('click', () => {
        document.getElementById('of-total').value = calcTotalFromForm();
    });
    document.getElementById('delete-order-btn').addEventListener('click', () => {
        if (editingOrderId) deleteOrder(editingOrderId);
    });
    document.getElementById('order-form').addEventListener('submit', saveOrderFromForm);

    // Item rows (delegated): product picker fills title and price, remove row
    document.getElementById('of-items').addEventListener('change', (e) => {
        const sel = e.target.closest('[data-item-product]');
        if (!sel) return;
        const row = sel.closest('[data-item-row]');
        const product = StoreData.getProducts().find(p => p.id === sel.value);
        if (product) {
            row.querySelector('[data-item-title]').value = product.title;
            row.querySelector('[data-item-price]').value = product.pricePKR;
            row.querySelector('[data-item-spec]').value = (product.sizes || [])[0] || '';
            document.getElementById('of-total').value = calcTotalFromForm();
        }
    });
    document.getElementById('of-items').addEventListener('click', (e) => {
        const rm = e.target.closest('[data-remove-item]');
        if (rm) {
            rm.closest('[data-item-row]').remove();
            document.getElementById('of-total').value = calcTotalFromForm();
        }
    });
    document.getElementById('of-items').addEventListener('input', (e) => {
        if (e.target.matches('[data-item-qty], [data-item-price]')) {
            document.getElementById('of-total').value = calcTotalFromForm();
        }
    });
    document.getElementById('of-shipping').addEventListener('input', () => {
        document.getElementById('of-total').value = calcTotalFromForm();
    });

    // Products
    document.getElementById('product-search').addEventListener('input', renderProducts);
    document.getElementById('open-add-product').addEventListener('click', () => openProductModal());
    document.getElementById('close-product-modal').addEventListener('click', closeProductModal);
    document.getElementById('cancel-product').addEventListener('click', closeProductModal);
    document.getElementById('product-form').addEventListener('submit', saveProductFromForm);
    document.getElementById('product-rows').addEventListener('click', (e) => {
        const edit = e.target.closest('[data-edit-product]');
        if (edit) return openProductModal(StoreData.getProducts().find(p => p.id === edit.dataset.editProduct));
        const del = e.target.closest('[data-delete-product]');
        if (del) deleteProduct(del.dataset.deleteProduct);
    });

    // Close modals with Escape or backdrop click
    ['order-modal', 'product-modal'].forEach(id => {
        document.getElementById(id).addEventListener('click', (e) => {
            if (e.target.id === id) id === 'order-modal' ? closeOrderModal() : closeProductModal();
        });
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { closeOrderModal(); closeProductModal(); }
    });

    renderAll();
    switchTab('overview');
});