// ============================================
//  BigBean — Firebase Shared Module
// ============================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.1/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  onSnapshot,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.12.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBgaVUJH7Y3yGQHBM_HMgQu-Tx-L_DprQo",
  authDomain: "bigbean-c3534.firebaseapp.com",
  projectId: "bigbean-c3534",
  storageBucket: "bigbean-c3534.firebasestorage.app",
  messagingSenderId: "188766575957",
  appId: "1:188766575957:web:dac71fc03d459263eaa3dc"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  onSnapshot,
  arrayUnion
};

export const ORDER_STATUSES = ['pending', 'preparing', 'ready', 'completed'];

export const DEFAULT_CONFIG = {
  categories: [
    { id: 'hot', name: 'Hot Drinks' },
    { id: 'iced', name: 'Iced Drinks' },
    { id: 'blended', name: 'Blended' },
    { id: 'food', name: 'Food & Sides' }
  ],
  statuses: ORDER_STATUSES,
  pricing: {
    sizes: [
      { id: 'S', label: 'S', priceAdd: 0 },
      { id: 'M', label: 'M', priceAdd: 10 },
      { id: 'L', label: 'L', priceAdd: 20 }
    ],
    addOns: [
      { id: 'espresso-shot', name: 'Extra Espresso Shot', price: 25 },
      { id: 'whipped-cream', name: 'Whipped Cream', price: 15 },
      { id: 'caramel-drizzle', name: 'Caramel Drizzle', price: 20 }
    ]
  }
};

export function normalizeStatus(status = 'pending') {
  return ORDER_STATUSES.includes(status) ? status : 'pending';
}

export function formatStatus(status = 'pending') {
  const safe = normalizeStatus(status);
  const label = safe.charAt(0).toUpperCase() + safe.slice(1);
  return `<span class="badge badge-${safe}">${label}</span>`;
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { uid, ...snap.data() } : null;
}

export async function requireRole(allowedRoles, redirectTo = 'login.html') {
  const allowed = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return new Promise(resolve => {
    onAuthStateChanged(auth, async user => {
      if (!user) {
        window.location.href = redirectTo;
        resolve(null);
        return;
      }

      const profile = await getUserProfile(user.uid);
      if (!profile || !allowed.includes(profile.role)) {
        await signOut(auth);
        window.location.href = redirectTo;
        resolve(null);
        return;
      }

      resolve({ user, profile });
    });
  });
}

export async function addAuditLog(action, details = {}) {
  const user = auth.currentUser;
  await addDoc(collection(db, 'audit_logs'), {
    action,
    details,
    userId: user?.uid || null,
    userEmail: user?.email || 'system',
    createdAt: serverTimestamp()
  });
}

export function statusHistoryEntry(status, actorId = null) {
  return {
    status: normalizeStatus(status),
    actorId,
    at: new Date().toISOString()
  };
}

// ============ CART UTILITY ============
export const Cart = {
  _key: 'bb_cart',
  get() { return JSON.parse(localStorage.getItem(this._key) || '[]'); },
  save(cart) { localStorage.setItem(this._key, JSON.stringify(cart)); },
  add(item) {
    const cart = this.get();
    const addonKey = list => (list || []).map(a => a.id).sort().join(',');
    const existing = cart.find(i =>
      i.id === item.id &&
      i.size === item.size &&
      i.sugar === item.sugar &&
      addonKey(i.addOns) === addonKey(item.addOns)
    );
    if (existing) existing.qty = (existing.qty || 1) + 1;
    else cart.push({ ...item, qty: 1 });
    this.save(cart);
    this.updateBadge();
  },
  updateQty(id, size, qty) {
    let cart = this.get();
    if (qty <= 0) cart = cart.filter(i => !(i.id === id && i.size === size));
    else { const item = cart.find(i => i.id === id && i.size === size); if (item) item.qty = qty; }
    this.save(cart);
    this.updateBadge();
  },
  remove(id, size) { this.updateQty(id, size, 0); },
  clear() { localStorage.removeItem(this._key); this.updateBadge(); },
  count() { return this.get().reduce((s, i) => s + (i.qty || 1), 0); },
  total() { return this.get().reduce((s, i) => s + i.price * (i.qty || 1), 0); },
  updateBadge() {
    document.querySelectorAll('.cart-badge').forEach(el => { el.textContent = this.count(); });
  }
};

// ============ TOAST UTILITY ============
export function toast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  el.innerHTML = `<span>${icons[type] || 'ℹ'}</span> ${msg}`;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

export function formatPrice(n) {
  return 'Php ' + Number(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatDate(ts) {
  const d = ts?.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
