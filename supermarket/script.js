const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const navMenu = document.getElementById("navLinks");
const menuBtn = document.getElementById("menuBtn");
const searchToggle = document.getElementById("searchToggle");
const searchPanel = document.getElementById("searchPanel");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const productCards = [...document.querySelectorAll(".product-card")];
const filters = document.querySelectorAll(".filter");
const cartDrawer = document.getElementById("cartDrawer");
const drawerOverlay = document.getElementById("drawerOverlay");
const closeCart = document.getElementById("closeCart");
const cartBtn = document.getElementById("cartBtn");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");
const backTop = document.getElementById("backTop");

let cart = JSON.parse(localStorage.getItem("freshmartCart") || "[]");

function renderCart() {
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  cartTotal.textContent = `₹${total.toLocaleString("en-IN")}`;

  if (!cart.length) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        Your basket is empty.<br>
        <small>Add a few favourites to get started.</small>
      </div>
    `;
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <div class="cart-row">

      <img src="${item.image}" alt="${item.name}">

      <div class="cart-product-details">
        <h4>${item.name}</h4>

        <strong class="cart-item-price">
          ₹${(item.price * item.qty).toLocaleString("en-IN")}
        </strong>

        <div class="cart-controls">

          <button 
            class="qty-btn"
            data-action="decrease"
            data-index="${index}"
            aria-label="Decrease quantity">
            −
          </button>

          <span class="qty-value">${item.qty}</span>

          <button 
            class="qty-btn"
            data-action="increase"
            data-index="${index}"
            aria-label="Increase quantity">
            +
          </button>

          <button 
            class="remove-btn"
            data-action="remove"
            data-index="${index}">
            Remove
          </button>

        </div>
      </div>

    </div>
  `).join("");
}

cartItems.addEventListener("click", (event) => {

  const button = event.target.closest("button");

  if (!button) return;

  const action = button.dataset.action;
  const index = Number(button.dataset.index);

  if (index < 0 || index >= cart.length) return;

  // Increase quantity
  if (action === "increase") {
    cart[index].qty += 1;

    saveCart();

    showToast(`${cart[index].name} quantity increased`);
  }

  // Decrease quantity
  if (action === "decrease") {

    if (cart[index].qty > 1) {
      cart[index].qty -= 1;
      saveCart();

      showToast(`${cart[index].name} quantity decreased`);
    } else {
      const productName = cart[index].name;

      cart.splice(index, 1);
      saveCart();

      showToast(`${productName} removed from your basket`);
    }
  }

  // Remove item completely
  if (action === "remove") {

    const productName = cart[index].name;

    cart.splice(index, 1);
    saveCart();

    showToast(`${productName} removed from your basket`);
  }

});

function saveCart() {
  localStorage.setItem("freshmartCart", JSON.stringify(cart));
  renderCart();
}

function addToCart(button) {
  const card = button.closest(".product-card");
  const name = button.dataset.product || card?.dataset.name || "FreshMart item";
  const price = Number(button.dataset.price || 0);
  const image = card?.querySelector("img")?.src || document.querySelector(".hero-card-product img")?.src || "";

  const existing = cart.find(item => item.name === name);
  if (existing) existing.qty += 1;
  else cart.push({ name, price, image, qty: 1 });

  saveCart();
  showToast(`${name} added to your basket`);
}

document.querySelectorAll(".add-product").forEach(button => {
  button.addEventListener("click", () => addToCart(button));
});

function openDrawer() {
  cartDrawer.classList.add("open");
  drawerOverlay.classList.add("show");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
}

function closeDrawer() {
  cartDrawer.classList.remove("open");
  drawerOverlay.classList.remove("show");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
}

cartBtn.addEventListener("click", openDrawer);
closeCart.addEventListener("click", closeDrawer);
drawerOverlay.addEventListener("click", closeDrawer);

menuBtn.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});

navLinks.forEach(link => {
  link.addEventListener("click", () => navMenu.classList.remove("open"));
});

searchToggle.addEventListener("click", () => {
  searchPanel.classList.toggle("open");
  if (searchPanel.classList.contains("open")) searchInput.focus();
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  filterProducts();
  searchInput.focus();
});

function filterProducts() {
  const term = searchInput.value.trim().toLowerCase();
  const activeFilter = document.querySelector(".filter.active")?.dataset.filter || "all";

  productCards.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const type = card.dataset.type;
    const matchesText = !term || name.includes(term);
    const matchesFilter = activeFilter === "all" || type === activeFilter;
    card.style.display = matchesText && matchesFilter ? "" : "none";
  });
}

searchInput.addEventListener("input", filterProducts);

filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    filterProducts();
  });
});

document.querySelectorAll(".category-card").forEach(card => {
  card.addEventListener("click", () => {
    const category = card.dataset.category;
    if (category) showToast(`${category} selected — showing popular picks`);
  });
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

const target = new Date();
target.setDate(target.getDate() + 2);
target.setHours(23, 59, 59, 999);

function updateCountdown() {
  const diff = Math.max(0, target - new Date());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-30% 0px -60% 0px" });

sections.forEach(section => observer.observe(section));

window.addEventListener("scroll", () => {
  backTop.classList.toggle("show", window.scrollY > 600);
});

backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

document.getElementById("newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("email");
  if (!email.checkValidity()) {
    email.reportValidity();
    return;
  }
  document.getElementById("newsletterSuccess").classList.add("show");
  email.value = "";
  showToast("Thanks! You're subscribed to FreshMart.");
});

document.getElementById("checkoutBtn").addEventListener("click", () => {

  if (!cart.length) {
    showToast("Your basket is empty");
    return;
  }

  // Clear cart
  cart = [];

  // Clear cart from localStorage
  localStorage.removeItem("freshmartCart");

  // Update cart count and total
  cartCount.textContent = "0";
  cartTotal.textContent = "₹0";

  // Show delivery message
  cartItems.innerHTML = `
    <div class="delivery-success">
      <div class="delivery-icon">✓</div>
      <h3>Order Confirmed!</h3>
      <p>Your item will be delivered soon. 🚚</p>
      <small>Thank you for shopping with FreshMart!</small>
    </div>
  `;

  showToast("Order placed successfully! Your item will be delivered.");

});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeDrawer();
    searchPanel.classList.remove("open");
    navMenu.classList.remove("open");
  }
});

renderCart();
