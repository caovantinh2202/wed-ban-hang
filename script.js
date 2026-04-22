// ===== CHECK LOGIN =====
function checkLogin() {
  const user = localStorage.getItem("user");

  // nếu chưa login → quay về login
  if (!user) {
    window.location.href = "login.html";
  } else {
    const name = document.getElementById("display-name");
    if (name) name.innerText = user;
  }
}

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

// ===== LOGIN =====
async function handleLogin() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const error = document.getElementById("error");

  if (!username || !password) {
    error.innerText = "Nhập đầy đủ!";
    return;
  }

  try {
    const res = await fetch("users.json");
    const users = await res.json();

    const user = users.find(
      u => u.username === username && u.password === password
    );

    if (user) {
      localStorage.setItem("user", username);

      // chuyển trang
      window.location.href = "index.html";
    } else {
      error.innerText = "Sai tài khoản!";
    }
  } catch (err) {
    error.innerText = "Lỗi load JSON!";
    console.error(err);
  }
  checkLogin();
}

// ===== PRODUCTS =====
let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// load sản phẩm
fetch("products.json")
  .then(res => res.json())
  .then(data => {
    products = data;
    renderProducts();
    renderCart();
  });

// HIỂN THỊ SẢN PHẨM
function renderProducts(list = products) {
  const container = document.getElementById("product-list");
  if (!container) return;

  container.innerHTML = "";

  list.forEach(p => {
    container.innerHTML += `
      <div class="product">
        <img src="${p.img}">
        <h4>${p.name}</h4>
        <p>${p.price}k</p>
        <button onclick="addToCart(${p.id})">Thêm</button>
      </div>
    `;
  });
}

// THÊM GIỎ
function addToCart(id) {
  const item = cart.find(p => p.id === id);

  if (item) {
    item.qty++;
  } else {
    const product = products.find(p => p.id === id);
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
}

// HIỂN THỊ GIỎ
function renderCart() {
  const cartDiv = document.getElementById("cart");
  const totalDiv = document.getElementById("total");

  if (!cartDiv) return;

  cartDiv.innerHTML = "";
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    cartDiv.innerHTML += `
      <p>
        ${item.name} x${item.qty} - ${item.price * item.qty}k
        <button onclick="removeItem(${index})">❌</button>
      </p>
    `;
  });

  if (totalDiv) {
    totalDiv.innerText = "Tổng: " + total + "k";
  }
}

// XÓA ITEM
function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
}

// XÓA HẾT
function clearCart() {
  cart = [];
  saveCart();
}

// LƯU
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

// SEARCH
function searchProduct() {
  const keyword = document.getElementById("search")?.value.toLowerCase() || "";

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(keyword)
  );

  renderProducts(filtered);
}
function checkout() {
  if (cart.length === 0) {
    alert("Giỏ hàng trống!");
    return;
  }

  let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  document.getElementById("checkout-total").innerText = "Tổng: " + total + "k";
  document.getElementById("checkout-modal").style.display = "flex";
}

function closeCheckout() {
  document.getElementById("checkout-modal").style.display = "none";
}

function confirmCheckout() {
  const name = document.getElementById("fullname").value;
  const phone = document.getElementById("phone").value;
  const address = document.getElementById("address").value;

  if (!name || !phone || !address) {
    alert("Nhập đầy đủ thông tin!");
    return;
  }

  cart = [];
  localStorage.removeItem("cart");
  renderCart();

  closeCheckout();

  const popup = document.getElementById("popup");
  popup.classList.add("show");

  setTimeout(() => {
    popup.classList.remove("show");
  }, 2000);
}

// ===== INIT =====
checkLogin();
