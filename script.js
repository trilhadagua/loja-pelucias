const products = [
  {
    id: 1,
    name: "Teddy, o Ursinho",
    category: "ursos",
    description: "Seu parceiro de todos os abraços",
    price: 89.9,
    badge: "Mais amado",
    rating: "4.9",
    image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1562040506-a9b32cb51b94?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=700&q=80",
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
    image: "https://images.unsplash.com/photo-1535930749574-1399327ce78f?auto=format&fit=crop&w=700&q=80",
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
document.querySelector("#checkout-button").addEventListener("click", () => {
  showToast("Em breve: finalização de compra segura! ♡");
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
