// Cart System with stackable items + notification + live checkout updates
const CART_KEY = "myshop_cart";

/* Storage helpers */
function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  broadcastCartUpdate();
}

/* Notification */
function showNotification(message) {
  const notif = document.createElement("div");
  notif.className = "cart-notification";
  notif.textContent = message;
  document.body.appendChild(notif);

  setTimeout(() => notif.style.opacity = "0", 1500);
  setTimeout(() => notif.remove(), 2000);
}

/* Dispatch event for live updates */
function broadcastCartUpdate() {
  const event = new CustomEvent("cartUpdated");
  document.dispatchEvent(event);
}

/* Add to cart */
function addToCart(name, price) {
  const cart = getCart();
  const existing = cart.find(item => item.name === name);

  if (existing) existing.qty++;
  else cart.push({ name, price, qty: 1 });

  saveCart(cart);
  showNotification(`${name} added to cart`);
  renderCart();
  renderCheckoutSummary();
}

/* Quantity controls */
function increaseQty(index) {
  const cart = getCart();
  cart[index].qty++;
  saveCart(cart);
  renderCart();
  renderCheckoutSummary();
}

function decreaseQty(index) {
  const cart = getCart();
  if (cart[index].qty > 1) cart[index].qty--;
  else cart.splice(index, 1);
  saveCart(cart);
  renderCart();
  renderCheckoutSummary();
}

function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
  renderCheckoutSummary();
}

function clearCart() {
  saveCart([]);
  renderCart();
  showNotification("Cart cleared");
  renderCheckoutSummary();
}

/* Render cart page */
function renderCart() {
  const cartItems = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("subtotal");
  const taxEl = document.getElementById("tax");
  const shippingEl = document.getElementById("shipping");
  const totalEl = document.getElementById("total");

  if (!cartItems || !subtotalEl || !taxEl || !shippingEl || !totalEl) return;

  const cart = getCart();
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="empty">Your cart is empty</p>`;
    subtotalEl.textContent = "$0.00";
    taxEl.textContent = "$0.00";
    shippingEl.textContent = "$0.00";
    totalEl.textContent = "$0.00";
    return;
  }

  let subtotal = 0;

  cart.forEach((item, index) => {
    subtotal += item.price * item.qty;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <span class="cart-name">${item.name}</span>
      <span class="cart-price">$${item.price.toFixed(2)}</span>
      <div class="qty-controls">
        <button class="qty-btn" onclick="decreaseQty(${index})">−</button>
        <span class="qty">${item.qty}</span>
        <button class="qty-btn" onclick="increaseQty(${index})">+</button>
        <button class="trash-btn" onclick="removeItem(${index})">🗑</button>
      </div>
    `;
    cartItems.appendChild(div);
  });

  const tax = subtotal * 0.07;
  const shipping = cart.length > 0 ? 6 : 0;
  const total = subtotal + tax + shipping;

  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  taxEl.textContent = `$${tax.toFixed(2)}`;
  shippingEl.textContent = `$${shipping.toFixed(2)}`;
  totalEl.textContent = `$${total.toFixed(2)}`;
}

/* Render checkout page summary */
function renderCheckoutSummary() {
  const subEl = document.getElementById("checkout-subtotal");
  const taxEl = document.getElementById("checkout-tax");
  const shipEl = document.getElementById("checkout-shipping");
  const totalEl = document.getElementById("checkout-total");

  if (!subEl || !taxEl || !shipEl || !totalEl) return;

  const cart = getCart();
  let subtotal = 0;
  cart.forEach(item => subtotal += item.price * item.qty);

  const tax = subtotal * 0.07;
  const shipping = cart.length > 0 ? 6 : 0;
  const total = subtotal + tax + shipping;

  subEl.textContent = `$${subtotal.toFixed(2)}`;
  taxEl.textContent = `$${tax.toFixed(2)}`;
  shipEl.textContent = `$${shipping.toFixed(2)}`;
  totalEl.textContent = `$${total.toFixed(2)}`;
}

/* Initial render */
document.addEventListener("DOMContentLoaded", () => {
  renderCart();
  renderCheckoutSummary();
});

/* Listen for cart changes in same page */
document.addEventListener("cartUpdated", renderCheckoutSummary);

/* Listen for cart changes in other tabs/windows */
window.addEventListener("storage", function(e) {
  if (e.key === CART_KEY) renderCheckoutSummary();
});
