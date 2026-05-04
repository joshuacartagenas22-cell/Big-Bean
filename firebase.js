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
  onSnapshot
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
  onSnapshot
};

// ============ CART UTILITY ============
export const Cart = {
  _key: 'bb_cart',
  get() { return JSON.parse(localStorage.getItem(this._key) || '[]'); },
  save(cart) { localStorage.setItem(this._key, JSON.stringify(cart)); },
  add(item) {
    const cart = this.get();
    const existing = cart.find(i => i.id === item.id && i.size === item.size);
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
