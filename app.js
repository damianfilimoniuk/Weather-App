// Replace with your actual OpenWeatherMap API key
const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
const API_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const STORAGE_KEY = "weather_app_saved_locations";

// DOM Elements
const navGpsBtn = document.getElementById("nav-gps-btn");
const fabGpsBtn = document.getElementById("fab-gps-btn");
const navAddBtn = document.getElementById("nav-add-btn");
const fabAddBtn = document.getElementById("fab-add-btn");

const statusMessage = document.getElementById("status-message");
const emptyState = document.getElementById("empty-state");
const locationsGrid = document.getElementById("locations-grid");

const modal = document.getElementById("add-location-modal");
const modalForm = document.getElementById("add-location-form");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalCancelBtn = document.getElementById("modal-cancel-btn");
const modalSubmitBtn = document.getElementById("modal-submit-btn");
const locationInput = document.getElementById("location-input");
const locationError = document.getElementById("location-error");

// Application State
let locations = loadLocations();

// --- LocalStorage Helpers ---
function loadLocations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
}

// --- Status Notification ---
let statusTimer;
function showStatus(message, type = "success") {
  clearTimeout(statusTimer);
  statusMessage.textContent = message;
  statusMessage.className = `status-message is-visible is-${type}`;
  statusTimer = setTimeout(() => {
    statusMessage.className = "status-message";
    statusMessage.textContent = "";
  }, 5000);
}

// --- API Fetching ---
async function fetchWeatherByQuery(params) {
  if (!API_KEY || API_KEY === "YOUR_OPENWEATHERMAP_API_KEY") {
    throw new Error("Please set your OpenWeatherMap API_KEY in app.js.");
  }

  const url = new URL(API_BASE_URL);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  url.searchParams.set("appid", API_KEY);
  url.searchParams.set("units", "metric");

  const response = await fetch(url.toString());
  const data = await response.json();

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Location not found. Please check the spelling.");
    }
    if (response.status === 401) {
      throw new Error("Invalid API key. Check your OpenWeatherMap API_KEY in app.js.");
    }
    throw new Error(data.message || "Failed to fetch weather data.");
  }

  return normalizeWeatherData(data);
}

function normalizeWeatherData(data) {
  return {
    id: data.id,
    name: data.name,
    country: data.sys?.country || "",
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
    description: data.weather?.[0]?.description || "Unknown",
    icon: data.weather?.[0]?.icon || "01d",
  };
}

// --- State Actions ---
function upsertLocation(weather) {
  const existingIndex = locations.findIndex((item) => item.id === weather.id);
  if (existingIndex !== -1) {
    locations[existingIndex] = weather;
    showStatus(`${weather.name} is already saved. Weather updated.`, "success");
  } else {
    locations.unshift(weather);
    showStatus(`Added ${weather.name} to your locations.`, "success");
  }
  saveLocations();
  renderLocations();
}

function removeLocation(id, name) {
  locations = locations.filter((item) => item.id !== id);
  saveLocations();
  renderLocations();
  showStatus(`Removed ${name}.`, "success");
}

async function refreshLocation(id) {
  try {
    const weather = await fetchWeatherByQuery({ id });
    upsertLocation(weather);
  } catch (error) {
    showStatus(error.message, "error");
  }
}

// --- Rendering ---
function renderLocations() {
  if (locations.length === 0) {
    emptyState.classList.remove("is-hidden");
    locationsGrid.innerHTML = "";
    return;
  }

  emptyState.classList.add("is-hidden");
  locationsGrid.innerHTML = "";

  locations.forEach((loc) => {
    const card = document.createElement("article");
    card.className = "weather-card";
    card.setAttribute("aria-label", `Weather in ${loc.name}${loc.country ? ", " + loc.country : ""}`);

    const iconUrl = `https://openweathermap.org/img/wn/${loc.icon}@2x.png`;

    card.innerHTML = `
      <header class="weather-card__header">
        <div>
          <h2 class="weather-card__city">${escapeHtml(loc.name)}</h2>
          ${loc.country ? `<p class="weather-card__country">${escapeHtml(loc.country)}</p>` : ""}
        </div>
        <div class="weather-card__actions">
          <button
            type="button"
            class="btn-icon js-refresh-btn"
            aria-label="Refresh weather for ${escapeHtml(loc.name)}"
          >
            <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path>
              <path d="M21 3v5h-5"></path>
            </svg>
          </button>
          <button
            type="button"
            class="btn-icon js-remove-btn"
            aria-label="Remove ${escapeHtml(loc.name)}"
          >
            <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
              <path d="M10 11v6M14 11v6"></path>
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
            </svg>
          </button>
        </div>
      </header>

      <div class="weather-card__main">
        <p class="weather-card__temp" aria-label="Temperature ${loc.temp} degrees Celsius">${loc.temp}°C</p>
        <div class="weather-card__condition">
          <img
            class="weather-card__icon"
            src="${iconUrl}"
            alt=""
            width="64"
            height="64"
          />
          <p class="weather-card__desc">${escapeHtml(loc.description)}</p>
        </div>
      </div>

      <dl class="weather-card__details">
        <div class="detail-item">
          <dt class="detail-item__label">Feels like</dt>
          <dd class="detail-item__value">${loc.feelsLike}°C</dd>
        </div>
        <div class="detail-item">
          <dt class="detail-item__label">Humidity</dt>
          <dd class="detail-item__value">${loc.humidity}%</dd>
        </div>
        <div class="detail-item">
          <dt class="detail-item__label">Wind</dt>
          <dd class="detail-item__value">${loc.windSpeed} km/h</dd>
        </div>
      </dl>
    `;

    card.querySelector(".js-refresh-btn").addEventListener("click", () => refreshLocation(loc.id));
    card.querySelector(".js-remove-btn").addEventListener("click", () => removeLocation(loc.id, loc.name));

    locationsGrid.appendChild(card);
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// --- GPS Handler ---
function handleGpsClick() {
  if (!navigator.geolocation) {
    showStatus("Geolocation is not supported by your browser.", "error");
    return;
  }

  navGpsBtn.disabled = true;
  fabGpsBtn.disabled = true;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;
        const weather = await fetchWeatherByQuery({ lat: latitude, lon: longitude });
        upsertLocation(weather);
      } catch (error) {
        showStatus(error.message, "error");
      } finally {
        navGpsBtn.disabled = false;
        fabGpsBtn.disabled = false;
      }
    },
    (error) => {
      navGpsBtn.disabled = false;
      fabGpsBtn.disabled = false;
      if (error.code === error.PERMISSION_DENIED) {
        showStatus("Location permission denied. Please allow access or add a city manually.", "error");
      } else {
        showStatus("Unable to retrieve your current location.", "error");
      }
    }
  );
}

// --- Modal Handlers ---
function openModal() {
  locationError.textContent = "";
  locationInput.value = "";
  modal.showModal();
  locationInput.focus();
}

function closeModal() {
  modal.close();
}

async function handleFormSubmit(event) {
  event.preventDefault();
  const city = locationInput.value.trim();

  if (!city) {
    locationError.textContent = "Please enter a city name.";
    locationInput.focus();
    return;
  }

  locationError.textContent = "";
  modalSubmitBtn.disabled = true;
  modalSubmitBtn.textContent = "Adding...";

  try {
    const weather = await fetchWeatherByQuery({ q: city });
    upsertLocation(weather);
    closeModal();
  } catch (error) {
    locationError.textContent = error.message;
  } finally {
    modalSubmitBtn.disabled = false;
    modalSubmitBtn.textContent = "Add Location";
  }
}

// --- Event Listeners ---
navGpsBtn.addEventListener("click", handleGpsClick);
fabGpsBtn.addEventListener("click", handleGpsClick);

navAddBtn.addEventListener("click", openModal);
fabAddBtn.addEventListener("click", openModal);

modalCloseBtn.addEventListener("click", closeModal);
modalCancelBtn.addEventListener("click", closeModal);
modalForm.addEventListener("submit", handleFormSubmit);

// Close modal when clicking backdrop
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

// Initial render
renderLocations();
