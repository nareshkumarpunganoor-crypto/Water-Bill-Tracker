/* =========================================
   WaterTrack v2 — app.js
   Sidebar layout | Default bills | Auto ID
   ========================================= */

'use strict';

/* ──────────────────────────────────────
   STATE
────────────────────────────────────── */
let bills         = [];
let filteredBills = [];
let deleteTargetId = null;
let isEditing     = false;

const STORAGE_KEY  = 'waterTrack_v2_bills';
const FIRST_RUN_KEY = 'waterTrack_v2_seeded';

/* ──────────────────────────────────────
   DEFAULT / SEED DATA
   (loaded only on first ever visit)
────────────────────────────────────── */
const DEFAULT_BILLS = [
  {
    id: 'seed001', name: 'Ravi Kumar',
    custId: 'CUST-001', usage: 1200, rate: 0.05,
    date: '2026-07-01', createdAt: '2026-07-01T08:00:00.000Z'
  },
  {
    id: 'seed002', name: 'Priya Sharma',
    custId: 'CUST-002', usage: 850,  rate: 0.05,
    date: '2026-07-03', createdAt: '2026-07-03T09:10:00.000Z'
  },
  {
    id: 'seed003', name: 'Mohammed Ali',
    custId: 'CUST-003', usage: 2100, rate: 0.04,
    date: '2026-07-08', createdAt: '2026-07-08T10:20:00.000Z'
  },
  {
    id: 'seed004', name: 'Sunita Patel',
    custId: 'CUST-004', usage: 620,  rate: 0.06,
    date: '2026-07-10', createdAt: '2026-07-10T11:00:00.000Z'
  },
  {
    id: 'seed005', name: 'Arjun Reddy',
    custId: 'CUST-005', usage: 1540, rate: 0.05,
    date: '2026-07-15', createdAt: '2026-07-15T12:30:00.000Z'
  },
  {
    id: 'seed006', name: 'Meena Iyer',
    custId: 'CUST-006', usage: 980,  rate: 0.055,
    date: '2026-07-20', createdAt: '2026-07-20T14:00:00.000Z'
  },
].map(b => ({ ...b, total: +(b.usage * b.rate).toFixed(2) }));

/* ──────────────────────────────────────
   AVATAR COLOURS
────────────────────────────────────── */
const AVATAR_COLORS = [
  '#7c3aed','#0891b2','#059669','#d97706',
  '#e11d48','#0284c7','#9333ea','#0f766e',
  '#b45309','#dc2626'
];

/* ──────────────────────────────────────
   INIT
────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  loadBills();
  setDefaultDate();
  startClock();
  renderAll();
  updateSummary();
});

/* ──────────────────────────────────────
   CLOCK
────────────────────────────────────── */
function startClock() {
  const el = document.getElementById('topbarDatetime');
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleDateString('en-IN', {
      weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
    }) + ' • ' + now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }
  tick();
  setInterval(tick, 30000);
}

/* ──────────────────────────────────────
   PERSISTENCE & SEEDING
────────────────────────────────────── */
function loadBills() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    bills = raw ? JSON.parse(raw) : [];
  } catch {
    bills = [];
  }

  /* Seed default bills on first visit */
  if (!localStorage.getItem(FIRST_RUN_KEY) && bills.length === 0) {
    bills = [...DEFAULT_BILLS];
    saveBills();
    localStorage.setItem(FIRST_RUN_KEY, '1');
  }

  filteredBills = [...bills];
}

function saveBills() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bills));
}

/* ──────────────────────────────────────
   AUTO CONSUMER ID GENERATOR
────────────────────────────────────── */
function generateNextCustomerId() {
  let maxNum = 0;
  bills.forEach(b => {
    const m = (b.custId || '').match(/^CUST-(\d+)$/i);
    if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
  });
  /* If no CUST-XXX pattern found, use total count as base */
  if (maxNum === 0) maxNum = bills.length;
  return 'CUST-' + String(maxNum + 1).padStart(3, '0');
}

/* ──────────────────────────────────────
   NAVIGATION
────────────────────────────────────── */
const SECTION_LABELS = {
  dashboard: '📊 Dashboard',
  bills:     '📋 All Bills',
  add:       '➕ Add New Bill'
};

function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.sb-item').forEach(b => b.classList.remove('active'));

  document.getElementById(`section-${name}`).classList.add('active');

  const navEl = document.getElementById(`nav${name.charAt(0).toUpperCase() + name.slice(1)}`);
  if (navEl) navEl.classList.add('active');

  const topbarEl = document.getElementById('topbarSection');
  if (topbarEl) topbarEl.textContent = SECTION_LABELS[name] || name;

  /* Refresh relevant render */
  if (name === 'bills')     { filteredBills = [...bills]; renderAllBills(); }
  if (name === 'dashboard') renderRecentBills();

  /* Auto-set Consumer ID when opening Add form fresh */
  if (name === 'add' && !isEditing) {
    document.getElementById('customerId').value = generateNextCustomerId();
    livePreview();
  }

  /* Close sidebar on mobile */
  closeSidebar();
}

/* ──────────────────────────────────────
   SIDEBAR TOGGLE (mobile)
────────────────────────────────────── */
function openSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('mobOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('mobOverlay').classList.remove('show');
  document.body.style.overflow = '';
}

/* ──────────────────────────────────────
   DEFAULT DATE
────────────────────────────────────── */
function setDefaultDate() {
  document.getElementById('billingDate').value = new Date().toISOString().split('T')[0];
}

/* ──────────────────────────────────────
   RENDER HELPERS
────────────────────────────────────── */
function renderAll() {
  renderRecentBills();
  renderAllBills();
}

/* ──────────────────────────────────────
   SUMMARY STATS
────────────────────────────────────── */
function updateSummary() {
  const count   = bills.length;
  const usage   = bills.reduce((a, b) => a + (parseFloat(b.usage)  || 0), 0);
  const revenue = bills.reduce((a, b) => a + (parseFloat(b.total)  || 0), 0);
  const avg     = count > 0 ? revenue / count : 0;

  /* Animated counters for stat cards */
  countUp('totalCustomers', count, 0, '');
  document.getElementById('totalUsage').textContent   = usage.toLocaleString('en-IN') + ' L';
  document.getElementById('totalRevenue').textContent = '₹' + revenue.toFixed(2);
  document.getElementById('avgBill').textContent      = '₹' + avg.toFixed(2);

  /* Sidebar quick stats */
  document.getElementById('sbTotalCustomers').textContent = count;
  document.getElementById('sbTotalUsage').textContent     = usage.toLocaleString('en-IN') + ' L';
  document.getElementById('sbRevenue').textContent        = '₹' + revenue.toFixed(2);

  /* Nav bill count badge */
  document.getElementById('navBillCount').textContent = count;
}

function countUp(id, target, decimals, suffix) {
  const el  = document.getElementById(id);
  const dur = 600;
  const t0  = performance.now();
  function step(t) {
    const p = Math.min((t - t0) / dur, 1);
    const v = target * (1 - Math.pow(1 - p, 3));
    el.textContent = (decimals ? v.toFixed(decimals) : Math.floor(v)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ──────────────────────────────────────
   BILL CALCULATION (live)
────────────────────────────────────── */
function calculateBill() {
  const u = parseFloat(document.getElementById('waterUsage').value)    || 0;
  const r = parseFloat(document.getElementById('ratePerLiter').value)  || 0;
  document.getElementById('totalDisplay').textContent = '₹ ' + (u * r).toFixed(2);
}

function updateEditTotal() {
  const u = parseFloat(document.getElementById('editUsage').value) || 0;
  const r = parseFloat(document.getElementById('editRate').value)  || 0;
  document.getElementById('editTotalDisplay').textContent = '₹ ' + (u * r).toFixed(2);
}

/* ──────────────────────────────────────
   LIVE PREVIEW
────────────────────────────────────── */
function livePreview() {
  const name  = document.getElementById('customerName').value   || '—';
  const cid   = document.getElementById('customerId').value     || '—';
  const usage = document.getElementById('waterUsage').value;
  const rate  = document.getElementById('ratePerLiter').value;
  const date  = document.getElementById('billingDate').value;
  const total = (parseFloat(usage) || 0) * (parseFloat(rate) || 0);

  document.getElementById('pvName').textContent  = name;
  document.getElementById('pvId').textContent    = cid;
  document.getElementById('pvUsage').textContent = usage ? usage + ' L' : '—';
  document.getElementById('pvRate').textContent  = rate  ? '₹' + parseFloat(rate).toFixed(2) + ' / L' : '—';
  document.getElementById('pvDate').textContent  = date  ? formatDate(date) : '—';
  document.getElementById('pvTotal').textContent = '₹ ' + total.toFixed(2);
}

/* Attach live preview listeners */
['customerName','customerId','waterUsage','ratePerLiter','billingDate'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', livePreview);
});

/* ──────────────────────────────────────
   ADD BILL FORM SUBMIT
────────────────────────────────────── */
function handleFormSubmit(e) {
  e.preventDefault();

  const name  = document.getElementById('customerName').value;
  const custId = document.getElementById('customerId').value;
  const usage = document.getElementById('waterUsage').value;
  const rate  = document.getElementById('ratePerLiter').value;
  const date  = document.getElementById('billingDate').value;

  if (!validateFields({ name, custId, usage, rate, date }, {
    name: 'errName', custId: 'errId', usage: 'errUsage', rate: 'errRate', date: 'errDate'
  })) return;

  const bill = {
    id:        Date.now().toString(),
    name:      name.trim(),
    custId:    custId.trim(),
    usage:     parseFloat(usage),
    rate:      parseFloat(rate),
    total:     +(parseFloat(usage) * parseFloat(rate)).toFixed(2),
    date:      date,
    createdAt: new Date().toISOString()
  };

  bills.unshift(bill);
  saveBills();
  filteredBills = [...bills];
  renderAll();
  updateSummary();
  resetForm();
  showSection('bills');
  showToast('Bill saved successfully! 🎉', 'success');
}

/* ──────────────────────────────────────
   RESET FORM
────────────────────────────────────── */
function resetForm() {
  document.getElementById('billForm').reset();
  isEditing = false;
  setDefaultDate();
  document.getElementById('totalDisplay').textContent = '₹ 0.00';
  ['errName','errId','errUsage','errRate','errDate'].forEach(id => {
    document.getElementById(id).textContent = '';
  });
  document.getElementById('formPageTitle').textContent = 'Add New Bill';
  document.getElementById('submitBtn').innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/>
    </svg>Save Bill`;
  /* Regenerate the auto customer ID */
  document.getElementById('customerId').value = generateNextCustomerId();
  livePreview();
}

/* ──────────────────────────────────────
   RENDER RECENT BILLS (dashboard)
────────────────────────────────────── */
function renderRecentBills() {
  const body   = document.getElementById('recentBillsBody');
  const empty  = document.getElementById('recentEmpty');
  const table  = document.getElementById('recentBillsTable');
  const recent = bills.slice(0, 5);

  if (recent.length === 0) {
    table.style.display = 'none';
    empty.classList.add('show');
  } else {
    table.style.display = '';
    empty.classList.remove('show');
    body.innerHTML = recent.map(b => `
      <tr>
        <td>
          <div class="cust-cell">
            <div class="cust-ava" style="background:${avatarColor(b.name)}">${initials(b.name)}</div>
            <span class="cust-name">${escHtml(b.name)}</span>
          </div>
        </td>
        <td><span class="cid-badge">${escHtml(b.custId)}</span></td>
        <td>${(+b.usage).toLocaleString('en-IN')} L</td>
        <td>₹${(+b.rate).toFixed(2)}</td>
        <td class="bill-amt">₹${(+b.total).toFixed(2)}</td>
        <td>${formatDate(b.date)}</td>
      </tr>
    `).join('');
  }
}

/* ──────────────────────────────────────
   RENDER ALL BILLS
────────────────────────────────────── */
function renderAllBills() {
  const body  = document.getElementById('allBillsBody');
  const empty = document.getElementById('allEmpty');
  const table = document.getElementById('allBillsTable');
  const data  = filteredBills;

  if (data.length === 0) {
    table.style.display = 'none';
    empty.classList.add('show');
  } else {
    table.style.display = '';
    empty.classList.remove('show');
    body.innerHTML = data.map((b, i) => `
      <tr>
        <td class="row-num">${i + 1}</td>
        <td>
          <div class="cust-cell">
            <div class="cust-ava" style="background:${avatarColor(b.name)}">${initials(b.name)}</div>
            <span class="cust-name">${escHtml(b.name)}</span>
          </div>
        </td>
        <td><span class="cid-badge">${escHtml(b.custId)}</span></td>
        <td>${(+b.usage).toLocaleString('en-IN')}</td>
        <td>₹${(+b.rate).toFixed(4)}</td>
        <td class="bill-amt">₹${(+b.total).toFixed(2)}</td>
        <td>${formatDate(b.date)}</td>
        <td>
          <div class="act-btns">
            <button class="act-btn edit" title="Edit" onclick="openEditModal('${b.id}')">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              </svg>
            </button>
            <button class="act-btn dl" title="Download Bill" onclick="downloadBill('${b.id}')">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
              </svg>
            </button>
            <button class="act-btn del" title="Delete" onclick="openDeleteModal('${b.id}')">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }
}

/* ──────────────────────────────────────
   SEARCH / FILTER
────────────────────────────────────── */
function filterBills() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  filteredBills = q
    ? bills.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.custId.toLowerCase().includes(q))
    : [...bills];
  renderAllBills();
}

/* ──────────────────────────────────────
   EDIT MODAL
────────────────────────────────────── */
function openEditModal(id) {
  const bill = bills.find(b => b.id === id);
  if (!bill) return;

  document.getElementById('editModalId').value  = id;
  document.getElementById('editName').value     = bill.name;
  document.getElementById('editCustId').value   = bill.custId;
  document.getElementById('editUsage').value    = bill.usage;
  document.getElementById('editRate').value     = bill.rate;
  document.getElementById('editDate').value     = bill.date;
  document.getElementById('editTotalDisplay').textContent = '₹ ' + (+bill.total).toFixed(2);

  clearErrors(['editErrName','editErrId','editErrUsage','editErrRate','editErrDate']);
  openModal('editModal');
}

function handleEditSubmit(e) {
  e.preventDefault();

  const id     = document.getElementById('editModalId').value;
  const name   = document.getElementById('editName').value;
  const custId = document.getElementById('editCustId').value;
  const usage  = document.getElementById('editUsage').value;
  const rate   = document.getElementById('editRate').value;
  const date   = document.getElementById('editDate').value;

  if (!validateFields({ name, custId, usage, rate, date }, {
    name: 'editErrName', custId: 'editErrId', usage: 'editErrUsage', rate: 'editErrRate', date: 'editErrDate'
  })) return;

  const idx = bills.findIndex(b => b.id === id);
  if (idx === -1) return;

  bills[idx] = {
    ...bills[idx],
    name:   name.trim(),
    custId: custId.trim(),
    usage:  parseFloat(usage),
    rate:   parseFloat(rate),
    total:  +(parseFloat(usage) * parseFloat(rate)).toFixed(2),
    date:   date
  };

  saveBills();
  filteredBills = [...bills];
  renderAll();
  updateSummary();
  closeModal();
  showToast('Bill updated! ✅', 'success');
}

/* ──────────────────────────────────────
   DELETE MODAL
────────────────────────────────────── */
function openDeleteModal(id) {
  const bill = bills.find(b => b.id === id);
  if (!bill) return;
  deleteTargetId = id;
  document.getElementById('deleteCustomerName').textContent = bill.name;
  openModal('deleteModal');
}

function confirmDelete() {
  if (!deleteTargetId) return;
  bills = bills.filter(b => b.id !== deleteTargetId);
  filteredBills = [...bills];
  saveBills();
  renderAll();
  updateSummary();
  closeModal('deleteModal');
  showToast('Bill deleted.', 'info');
  deleteTargetId = null;
}

/* ──────────────────────────────────────
   MODAL HELPERS
────────────────────────────────────── */
function openModal(id) {
  const el = document.getElementById(id || 'editModal');
  el.classList.add('open');
  el.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const el = document.getElementById(id || 'editModal');
  el.classList.remove('open');
  el.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* Overlay click closes modals */
document.querySelectorAll('.modal-overlay').forEach(ov => {
  ov.addEventListener('click', e => {
    if (e.target === ov) closeModal(ov.id);
  });
});

/* Escape key closes modals */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(el => closeModal(el.id));
  }
});

/* ──────────────────────────────────────
   DOWNLOAD / PRINT
────────────────────────────────────── */
function downloadBill(id) {
  const bill = bills.find(b => b.id === id);
  if (!bill) return;

  const billNo = 'WBT-' + bill.id.slice(-6).toUpperCase();

  document.getElementById('printContent').innerHTML = `
    <div>
      <div class="ph-top">
        <div>
          <div class="ph-brand">💧 WaterTrack</div>
          <div class="ph-brand-sub">Smart Billing Dashboard</div>
        </div>
        <div class="ph-bno">
          <div class="lbl">BILL NUMBER</div>
          <div class="val">${billNo}</div>
          <div class="lbl" style="margin-top:6px;">DATE GENERATED</div>
          <div class="val" style="font-size:0.8rem;">${new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</div>
        </div>
      </div>

      <div class="sec-lbl">CUSTOMER INFORMATION</div>
      <div class="pr-grid">
        <div class="pr-f"><span>Customer Name</span><strong>${escHtml(bill.name)}</strong></div>
        <div class="pr-f"><span>Consumer ID</span><strong>${escHtml(bill.custId)}</strong></div>
        <div class="pr-f"><span>Billing Date</span><strong>${formatDate(bill.date)}</strong></div>
        <div class="pr-f"><span>Bill Number</span><strong>${billNo}</strong></div>
      </div>

      <div class="sec-lbl">CONSUMPTION DETAILS</div>
      <div class="pr-grid">
        <div class="pr-f"><span>Water Consumed</span><strong>${(+bill.usage).toLocaleString('en-IN')} Liters</strong></div>
        <div class="pr-f"><span>Rate per Liter</span><strong>₹${(+bill.rate).toFixed(4)}</strong></div>
        <div class="pr-f"><span>Calculation</span><strong>${(+bill.usage).toLocaleString('en-IN')} L × ₹${(+bill.rate).toFixed(4)}</strong></div>
        <div class="pr-f"><span>Status</span><strong>Issued</strong></div>
      </div>

      <div class="pr-total">
        <span>TOTAL AMOUNT DUE</span>
        <strong>₹${(+bill.total).toFixed(2)}</strong>
      </div>

      <div class="pr-footer">
        <p>WaterTrack Smart Billing Dashboard — ${billNo}</p>
        <p style="margin-top:4px;opacity:0.7;">Generated on ${new Date().toLocaleString('en-IN')} • Thank you!</p>
      </div>
    </div>
  `;

  window.print();
  showToast('Opening print dialog…', 'info');
}

/* ──────────────────────────────────────
   VALIDATION
────────────────────────────────────── */
function validateFields(vals, errIds) {
  let ok = true;
  function set(eid, msg) {
    const el = document.getElementById(eid);
    if (el) el.textContent = msg;
    if (msg) ok = false;
  }

  set(errIds.name,   !vals.name.trim()                             ? 'Customer name is required.'   : '');
  set(errIds.custId, !vals.custId.trim()                           ? 'Consumer ID is required.'      : '');
  set(errIds.usage,  vals.usage === ''                             ? 'Usage is required.'            :
                     isNaN(+vals.usage)                           ? 'Enter a valid number.'         :
                     +vals.usage < 0                              ? 'Cannot be negative.'           : '');
  set(errIds.rate,   vals.rate === ''                              ? 'Rate is required.'             :
                     isNaN(+vals.rate)                            ? 'Enter a valid number.'         :
                     +vals.rate < 0                              ? 'Cannot be negative.'           : '');
  set(errIds.date,  !vals.date                                    ? 'Billing date is required.'     : '');

  return ok;
}

function clearErrors(ids) {
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

/* ──────────────────────────────────────
   TOAST
────────────────────────────────────── */
function showToast(msg, type = 'info') {
  const icons = {
    success: '✅',
    error:   '❌',
    info:    '💡'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-ico">${icons[type] || icons.info}</span>
    <span style="flex:1">${msg}</span>
    <div class="toast-bar"></div>
  `;
  document.getElementById('toastStack').appendChild(toast);

  setTimeout(() => {
    toast.classList.add('out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, 3000);
}

/* ──────────────────────────────────────
   UTILITY HELPERS
────────────────────────────────────── */
function initials(name) {
  return (name || '?').split(' ').filter(Boolean).slice(0, 2)
    .map(w => w[0]).join('').toUpperCase();
}

function avatarColor(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function formatDate(ds) {
  if (!ds) return '—';
  return new Date(ds + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}
