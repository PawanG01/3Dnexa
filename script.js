// --- 1. CONFIG ---
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwbKej1IPrEYL0Smbf_Pce7WXL-6vN3dRoNCnMfRQDojnkVyRiiTldLygSKXwpir727YQ/exec"; // Google Apps Script Deploy URL ithe tak
const WA_NUMBER = "9189565254442";

// --- 2. MOBILE MENU ---
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });
}

// --- 3. LIVE PRODUCT CATALOGUE (GOOGLE SHEET) ---
let products = [];
const productGrid = document.getElementById("productGrid");
const filterBtns = document.querySelectorAll(".filter-btn");

async function loadProducts() {
  productGrid.innerHTML = `<p style="text-align:center; grid-column:1/-1; color:#64748b;">Loading 3D NEXA Catalogue...</p>`;

  try {
    const res = await fetch(SCRIPT_URL);
    if (!res.ok) throw new Error("Network response error");
    products = await res.json();

    if (!Array.isArray(products) || products.length === 0) {
      productGrid.innerHTML = `<p style="text-align:center; grid-column:1/-1; color:#64748b;">No products added yet.</p>`;
      return;
    }

    renderProducts("all");
  } catch (err) {
    console.error("Catalogue Load Error:", err);
    productGrid.innerHTML = `<p style="text-align:center; grid-column:1/-1; color:#dc2626;">Catalogue load jhala nahi. Script URL ani internet check kara.</p>`;
  }
}

function renderProducts(filter = "all") {
  productGrid.innerHTML = "";
  const filtered = filter === "all" ? products : products.filter(p => p.category === filter);

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p style="text-align:center; grid-column:1/-1; color:#64748b;">Ya category madhe sadhya products nahit.</p>`;
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy" />
      <div class="product-body">
        <span class="product-cat">${product.categoryLabel || "3D Print"}</span>
        <h3>${product.name}</h3>
        <p>${product.desc || ""}</p>
        <span class="product-action">${product.price ? product.price + " • " : ""}View Sizes & Order →</span>
      </div>
    `;
    card.addEventListener("click", () => openModal(product));
    productGrid.appendChild(card);
  });
}

// Filter Buttons Click
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProducts(btn.dataset.filter);
  });
});

// --- 4. PRODUCT MODAL (POPUP) ---
const modal = document.getElementById("productModal");
const modalClose = document.getElementById("modalClose");
const modalImg = document.getElementById("modalImg");
const modalCat = document.getElementById("modalCat");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalSizes = document.getElementById("modalSizes");
const modalWaBtn = document.getElementById("modalWaBtn");

let selectedSize = "";

function openModal(product) {
  modalImg.src = product.image;
  modalCat.textContent = product.categoryLabel || "3D Print";
  modalTitle.textContent = product.name;
  modalDesc.textContent = product.desc || "";

  modalSizes.innerHTML = "";
  const sizesList = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ["Standard"];
  selectedSize = sizesList[0];
  updateWaLink(product.name, selectedSize, product.price);

  sizesList.forEach((size, index) => {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = `size-pill ${index === 0 ? "selected" : ""}`;
    pill.textContent = size;
    pill.addEventListener("click", () => {
      document.querySelectorAll(".size-pill").forEach(p => p.classList.remove("selected"));
      pill.classList.add("selected");
      selectedSize = size;
      updateWaLink(product.name, selectedSize, product.price);
    });
    modalSizes.appendChild(pill);
  });

  modal.classList.add("open");
}

function updateWaLink(productName, size, price) {
  const priceText = price ? ` (${price})` : "";
  const msg = `Hi 3D NEXA! I want to order *${productName}*${priceText} — Option/Size: ${size}. Please share details.`;
  modalWaBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

modalClose.addEventListener("click", () => modal.classList.remove("open"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.remove("open");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") modal.classList.remove("open");
});

// --- 5. INITIAL LOAD ---
loadProducts();