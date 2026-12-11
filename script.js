const products = [
  {
    id: 1,
    name: "Teddy, o Ursinho",
    category: "ursos",
    description: "Seu parceiro de todos os abraços",
    price: 89.9,
    badge: "Mais amado",
    rating: "4.9",
    image: "images/teddy.svg",
    imageAlt: "Ursinho de pelúcia marrom",
  },
  {
    id: 2,
    name: "Pipoca, a Capivara",
    category: "bichinhos",
    description: "Calminha e cheia de carinho",
    price: 74.9,
    badge: "Novidade",
    rating: "5.0",
    image: "images/capybara.svg",
    imageAlt: "Pelúcia de capivara",
  },
  {
    id: 3,
    name: "Nina, a Coelhinha",
    category: "bichinhos",
    description: "Orelhinhas feitas para apertar",
    price: 69.9,
    badge: "",
    rating: "4.8",
    image: "images/bunny.svg",
    imageAlt: "Coelhinha de pelúcia",
  },
  {
    id: 4,
    name: "Luna, a Ursinha",
    category: "presentes",
    description: "Um presente cheio de ternura",
    price: 99.9,
    badge: "Presente perfeito",
    rating: "4.9",
    image: "images/bear-gift.svg",
    imageAlt: "Ursinha de pelúcia para presentear",
  },
  {
    id: 5,
    name: "Pingo, o Cachorrinho",
    category: "bichinhos",
    description: "Lealdade e fofura sem limites",
    price: 79.9,
    badge: "",
    rating: "4.9",
    image: "images/puppy.svg",
    imageAlt: "Cachorrinho fofo",
  },
  {
    id: 6,
    name: "Mimi, a Gatinha",
    category: "presentes",
    description: "Ronronados em forma de abraço",
    price: 84.9,
    badge: "",
    rating: "4.8",
    image: "images/kitty.svg",
    imageAlt: "Gatinho fofo para dar de presente",
  },
  {
    id: 7,
    name: "Bento, o Ursão",
    category: "ursos",
    description: "Um abraço grandão e quentinho",
    price: 129.9,
    badge: "Tamanho abraço",
    rating: "5.0",
    image: "images/big-bear.svg",
    imageAlt: "Ursinho de pelúcia macio",
  },
  {
    id: 8,
    name: "Dengo, o Elefantinho",
    category: "bichinhos",
    description: "O amigo mais gentil da turma",
    price: 94.9,
    badge: "",
    rating: "4.9",
    image: "images/elephant.svg",
    imageAlt: "Elefantinho de pelúcia",
  },
];

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const productGrid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const cartOverlay = document.querySelector("#cart-overlay");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const cartCount = document.querySelector("#cart-count");
const toast = document.querySelector("#toast");

let activeCategory = "todos";
let cart = loadCart();
let shippingCost = null;
let toastTimeout;

function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("nuvem-cart") || "[]");
    if (!Array.isArray(savedCart)) return [];
    return savedCart.filter(
      (item) =>
        Number.isInteger(item.id) &&
        products.some((product) => product.id === item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch (error) {
    console.error("Não foi possível carregar a sacola salva.", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("nuvem-cart", JSON.stringify(cart));
  } catch (error) {
    console.error("Não foi possível salvar a sacola.", error);
    showToast("Não foi possível salvar sua sacola neste navegador.");
  }
}

function renderProducts() {
  const search = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  const visibleProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "todos" ||
      product.category === activeCategory ||
      (activeCategory === "presentes" && product.category === "presentes");
    const matchesSearch = `${product.name} ${product.description}`
      .toLocaleLowerCase("pt-BR")
      .includes(search);
    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-image-wrap">
            <img class="product-image" src="${product.image}" alt="${product.imageAlt}" loading="lazy" />
            ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
            <button class="favorite-button" type="button" data-favorite="${product.id}" aria-label="Favoritar ${product.name}" aria-pressed="false">♡</button>
          </div>
          <div class="product-info">
            <div class="product-name-row">
              <h3>${product.name}</h3>
              <span class="rating">★ <span>${product.rating}</span></span>
            </div>
            <p class="product-description">${product.description}</p>
            <div class="product-buy-row">
              <span class="product-price">${money.format(product.price)}</span>
              <button class="add-button" type="button" data-add="${product.id}"><span aria-hidden="true">＋</span> Adicionar</button>
            </div>
          </div>
        </article>`,
    )
    .join("");

  emptyState.hidden = visibleProducts.length > 0;
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);

  cartCount.textContent = itemCount;
  cartEmpty.hidden = cart.length > 0;
  cartFooter.hidden = cart.length === 0;
  cartItems.innerHTML = cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return `
        <article class="cart-line">
          <img src="${product.image}" alt="${product.imageAlt}" />
          <div class="cart-line-info">
            <strong>${product.name}</strong>
            <span>${money.format(product.price)}</span>
            <div class="quantity-control" aria-label="Quantidade de ${product.name}">
              <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>
          <button class="remove-item" type="button" data-remove="${product.id}" aria-label="Remover ${product.name}">×</button>
        </article>`;
    })
    .join("");
  document.querySelector("#cart-subtotal").textContent = money.format(total);
}

function renderOrderSummary() {
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);

  document.querySelector("#summary-items").innerHTML = cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return `
        <div class="summary-item">
          <img src="${product.image}" alt="" />
          <span>${product.name}<small>Qtd. ${item.quantity}</small></span>
          <strong>${money.format(product.price * item.quantity)}</strong>
        </div>`;
    })
    .join("");
  document.querySelector("#summary-subtotal").textContent = money.format(subtotal);
  updateOrderTotal();
}

function updateOrderTotal() {
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
  document.querySelector("#summary-shipping").textContent =
    shippingCost === null ? "A calcular" : money.format(shippingCost);
  document.querySelector("#summary-total").textContent = money.format(
    subtotal + (shippingCost ?? 0),
  );
}

function openCheckout() {
  shippingCost = null;
  document.querySelector("#checkout-form").reset();
  document.querySelector("#shipping-options").hidden = true;
  document.querySelector("#shipping-message").textContent =
    "Informe seu CEP para ver as opções de entrega.";
  document.querySelector("#checkout-content").hidden = false;
  document.querySelector("#checkout-confirmation").hidden = true;
  document.querySelector(".checkout-progress").hidden = false;
  renderOrderSummary();
  cartOverlay.hidden = true;
  document.querySelector("#checkout-overlay").hidden = false;
  document.body.classList.remove("cart-open");
  document.body.classList.add("checkout-open");
  document.querySelector("#postal-code").focus();
}

function closeCheckout(returnToCart = true) {
  document.querySelector("#checkout-overlay").hidden = true;
  document.body.classList.remove("checkout-open");
  if (returnToCart) setCartOpen(true);
  else setCartOpen(false);
}

function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) existingItem.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${products.find((product) => product.id === productId).name} foi para sua sacola ♡`);
}

function updateQuantity(productId, change) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2800);
}

function setCartOpen(isOpen) {
  cartOverlay.hidden = !isOpen;
  document.body.classList.toggle("cart-open", isOpen);
  if (isOpen) document.querySelector("#close-cart").focus();
  else document.querySelector("#open-cart").focus();
}

document.querySelectorAll(".category-chip").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelector(".category-chip.active").classList.remove("active");
    button.classList.add("active");
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favoriteButton = event.target.closest("[data-favorite]");
  if (addButton) addToCart(Number(addButton.dataset.add));
  if (favoriteButton) {
    const isFavorite = favoriteButton.getAttribute("aria-pressed") === "true";
    favoriteButton.setAttribute("aria-pressed", String(!isFavorite));
    favoriteButton.classList.toggle("is-favorite", !isFavorite);
    favoriteButton.textContent = isFavorite ? "♡" : "♥";
    if (!isFavorite) showToast("Salvo na sua lista de favoritos ♡");
  }
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    updateQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.change));
  }
  if (removeButton) {
    cart = cart.filter((item) => item.id !== Number(removeButton.dataset.remove));
    saveCart();
    renderCart();
  }
});

document.querySelector("#open-cart").addEventListener("click", () => setCartOpen(true));
document.querySelector("#close-cart").addEventListener("click", () => setCartOpen(false));
document.querySelector("#close-cart-backdrop").addEventListener("click", () => setCartOpen(false));
document.querySelector("#continue-shopping").addEventListener("click", () => setCartOpen(false));
document.querySelector("#checkout-button").addEventListener("click", openCheckout);
document.querySelector("#calculate-shipping").addEventListener("click", () => {
  const postalCodeInput = document.querySelector("#postal-code");
  const postalCode = postalCodeInput.value.replace(/\D/g, "");
  const message = document.querySelector("#shipping-message");
  if (postalCode.length !== 8) {
    message.textContent = "Digite um CEP válido com 8 números para consultar o frete.";
    postalCodeInput.focus();
    return;
  }

  document.querySelector("#shipping-options").hidden = false;
  document.querySelector('input[name="shipping"][value="14.9"]').checked = true;
  shippingCost = 14.9;
  message.textContent = `Opções demonstrativas para o CEP ${postalCode.slice(0, 5)}-${postalCode.slice(5)}.`;
  updateOrderTotal();
});
document.querySelector("#postal-code").addEventListener("input", (event) => {
  const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
  event.target.value = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
});
document.querySelector("#shipping-options").addEventListener("change", (event) => {
  if (event.target.name !== "shipping") return;
  shippingCost = Number(event.target.value);
  updateOrderTotal();
});
document.querySelector("#checkout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (shippingCost === null) {
    document.querySelector("#shipping-message").textContent = "Calcule o frete antes de continuar.";
    return;
  }
  document.querySelector("#checkout-content").hidden = true;
  document.querySelector(".checkout-progress").hidden = true;
  document.querySelector("#checkout-confirmation").hidden = false;
  document.querySelector("#return-to-store").focus();
});
document.querySelector("#close-checkout").addEventListener("click", () => closeCheckout());
document.querySelector("#close-checkout-backdrop").addEventListener("click", () => closeCheckout());
document.querySelector("#back-to-cart").addEventListener("click", () => closeCheckout());
document.querySelector("#return-to-store").addEventListener("click", () => closeCheckout(false));
document.querySelector("#checkout-overlay").addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCheckout();
});
document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Prontinho! Você vai receber uma dose de fofura ♡");
  event.currentTarget.reset();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartOverlay.hidden) setCartOpen(false);
});

renderProducts();
renderCart();
