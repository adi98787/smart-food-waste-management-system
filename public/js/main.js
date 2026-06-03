const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn) {
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });
}

const API = "http://localhost:5000/api";
const token = localStorage.getItem("token");

const authHeaders = () => ({
  Authorization: `Bearer ${token}`
});

function saveAuth(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

function logout() {
  localStorage.clear();
  location.href = "login.html";
}

async function registerUser(e) {
  e.preventDefault();

  const body = Object.fromEntries(new FormData(e.target));

  const res = await fetch(`${API}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();

  if (!res.ok) {
    return alert(data.message);
  }

  saveAuth(data);
  location.href = "index.html";
}

async function loginUser(e) {
  e.preventDefault();

  const body = Object.fromEntries(new FormData(e.target));

  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();

  if (!res.ok) {
    return alert(data.message);
  }

  saveAuth(data);
  location.href = "index.html";
}

async function addFood(e) {
  e.preventDefault();

  const formData = new FormData(e.target);

  const res = await fetch(`${API}/foods`, {
    method: "POST",
    headers: authHeaders(),
    body: formData
  });

  const data = await res.json();

  if (!res.ok) {
    return alert(data.message);
  }

  alert("Food donation submitted for admin approval");
  e.target.reset();
}

async function loadFoods() {
  const location =
    document.getElementById("locationSearch")?.value || "";

  const res = await fetch(
    `${API}/foods?location=${encodeURIComponent(location)}`
  );

  const foods = await res.json();
  const box = document.getElementById("foodsList");

  if (!box) return;

  box.innerHTML =
    foods
      .map(
        food => `
          <article class="food-card">
            <img 
              src="${food.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800"}" 
              alt="food"
            >

            <span class="badge">${food.foodType}</span>

            <h3>${food.foodName}</h3>

            <p>${food.description || ""}</p>

            <p><b>Quantity:</b> ${food.quantity}</p>

            <p><b>Location:</b> ${food.location}</p>

            <p>
              <b>Expiry:</b> 
              ${new Date(food.expiryTime).toLocaleString()}
            </p>

            <button 
              class="btn" 
              onclick="requestFood('${food._id}')"
            >
              Request Food
            </button>
          </article>
        `
      )
      .join("") || "<p>No food available right now.</p>";
}

async function requestFood(foodId) {
  if (!token) {
    return alert("Please login as NGO first");
  }

  const pickupTime = prompt(
    "Enter pickup date/time, e.g. 2026-06-05 18:30"
  );

  const res = await fetch(`${API}/requests/${foodId}`, {
    method: "POST",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ pickupTime })
  });

  const data = await res.json();

  if (!res.ok) {
    return alert(data.message);
  }

  alert("Food request sent successfully");
  loadFoods();
}

async function loadDonorDashboard() {
  const box = document.getElementById("donorFoods");

  if (!box) return;

  const res = await fetch(`${API}/foods/my`, {
    headers: authHeaders()
  });

  const foods = await res.json();

  box.innerHTML = foods
    .map(
      food => `
        <tr>
          <td>${food.foodName}</td>
          <td>${food.quantity}</td>
          <td>${food.location}</td>
          <td class="status">${food.status}</td>
        </tr>
      `
    )
    .join("");
}

async function loadAdminDashboard() {
  const stats = document.getElementById("adminStats");

  if (!stats) return;

  const res = await fetch(`${API}/admin/dashboard`, {
    headers: authHeaders()
  });

  const data = await res.json();

  stats.innerHTML = Object.entries(data)
    .map(
      ([key, value]) => `
        <div class="dash-card">
          <h3>${value}</h3>
          <p>${key}</p>
        </div>
      `
    )
    .join("");
}

async function loadNgoDashboard() {
  const box = document.getElementById("ngoRequests");

  if (!box) return;

  const res = await fetch(`${API}/requests/my`, {
    headers: authHeaders()
  });

  const requests = await res.json();

  box.innerHTML = requests
    .map(
      request => `
        <tr>
          <td>${request.foodId?.foodName || "Food"}</td>
          <td>${request.foodId?.location || "-"}</td>
          <td>${new Date(request.pickupTime).toLocaleString()}</td>
          <td class="status">${request.requestStatus}</td>
        </tr>
      `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  loadFoods();
  loadDonorDashboard();
  loadAdminDashboard();
  loadNgoDashboard();
});
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log("MongoDB connection failed:", err.message);
  });
  console.log("MONGO_URI =", process.env.MONGO_URI);