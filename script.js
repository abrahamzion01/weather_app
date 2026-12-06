const API_BASE = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";

const elements = {
  form: document.querySelector("#search-form"),
  input: document.querySelector("#city-input"),
  locationButton: document.querySelector("#location-button"),
  status: document.querySelector("#status-message"),
  content: document.querySelector("#weather-content"),
  city: document.querySelector("#city-name"),
  date: document.querySelector("#current-date"),
  icon: document.querySelector("#current-icon"),
  temperature: document.querySelector("#current-temp"),
  condition: document.querySelector("#current-condition"),
  feelsLike: document.querySelector("#feels-like"),
  humidity: document.querySelector("#humidity"),
  wind: document.querySelector("#wind-speed"),
  pressure: document.querySelector("#pressure"),
  uv: document.querySelector("#uv-index"),
  sunrise: document.querySelector("#sunrise"),
  sunset: document.querySelector("#sunset"),
  tip: document.querySelector("#weather-tip"),
  forecast: document.querySelector("#forecast-grid")
};

const weatherCodes = {
  0: ["Clear sky", "☀"], 1: ["Mainly clear", "🌤"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁"], 45: ["Fog", "🌫"], 48: ["Rime fog", "🌫"],
  51: ["Light drizzle", "🌦"], 53: ["Drizzle", "🌦"], 55: ["Dense drizzle", "🌧"],
  56: ["Freezing drizzle", "🌧"], 57: ["Heavy freezing drizzle", "🌧"],
  61: ["Light rain", "🌦"], 63: ["Rain", "🌧"], 65: ["Heavy rain", "🌧"],
  66: ["Freezing rain", "🌧"], 67: ["Heavy freezing rain", "🌧"],
  71: ["Light snow", "🌨"], 73: ["Snow", "🌨"], 75: ["Heavy snow", "❄"],
  77: ["Snow grains", "❄"], 80: ["Rain showers", "🌦"], 81: ["Showers", "🌧"],
  82: ["Heavy showers", "⛈"], 85: ["Snow showers", "🌨"], 86: ["Heavy snow showers", "🌨"],
  95: ["Thunderstorm", "⛈"], 96: ["Thunderstorm with hail", "⛈"], 99: ["Severe thunderstorm", "⛈"]
};

function describeWeather(code) {
  return weatherCodes[code] || ["Weather conditions", "🌤"];
}

function setStatus(message, isError = false) {
  elements.status.textContent = message;
  elements.status.classList.toggle("error", isError);
}

function formatTime(value) {
  if (!value) return "--:--";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" })
    .format(new Date(value));
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long", day: "numeric", month: "long"
  }).format(new Date(value));
}

function getWeatherTip(code, temperature, wind) {
  if ([95, 96, 99].includes(code)) return "Thunderstorms are expected. Stay indoors and keep away from exposed areas.";
  if ([61, 63, 65, 80, 81, 82].includes(code)) return "Rain is in the forecast. Consider carrying an umbrella when heading out.";
  if (temperature >= 32) return "It is a hot day. Drink water regularly and take breaks in the shade.";
  if (wind >= 30) return "It is quite windy. Secure loose outdoor items and take care outside.";
  if (temperature <= 12) return "It is a cool day. A light jacket may make your outing more comfortable.";
  return "Conditions look fairly comfortable. Enjoy your day and keep an eye on the forecast.";
}

async function searchCity(city) {
  const url = new URL(GEOCODING_BASE);
  url.search = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("City search is temporarily unavailable. Please try again.");
  const data = await response.json();
  if (!data.results?.length) throw new Error(`We couldn't find "${city}". Check the spelling and try again.`);
  return data.results[0];
}

async function getWeather(latitude, longitude) {
  const url = new URL(API_BASE);
  url.search = new URLSearchParams({
    latitude, longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,surface_pressure",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
    timezone: "auto",
    forecast_days: "5",
    wind_speed_unit: "kmh"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data could not be loaded. Please try again.");
  return response.json();
}

function renderForecast(daily) {
  elements.forecast.replaceChildren();
  daily.time.forEach((date, index) => {
    const [description, icon] = describeWeather(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-day";

    const day = document.createElement("span");
    day.className = "day-name";
    day.textContent = index === 0 ? "Today" : new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(`${date}T12:00:00`));
    const weatherIcon = document.createElement("span");
    weatherIcon.className = "day-icon";
    weatherIcon.setAttribute("aria-hidden", "true");
    weatherIcon.textContent = icon;
    const condition = document.createElement("span");
    condition.className = "day-condition";
    condition.textContent = description;
    const temps = document.createElement("div");
    temps.className = "day-temps";
    const high = document.createElement("span");
    high.textContent = `${Math.round(daily.temperature_2m_max[index])}°`;
    const low = document.createElement("span");
    low.className = "low";
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}°`;
    temps.append(high, low);
    card.append(day, weatherIcon, condition, temps);
    elements.forecast.append(card);
  });
}

function renderWeather(place, data) {
  const current = data.current;
  const daily = data.daily;
  const [description, icon] = describeWeather(current.weather_code);
  const placeName = [place.name, place.admin1, place.country].filter(Boolean);
  elements.city.textContent = [...new Set(placeName)].join(", ");
  elements.date.textContent = formatDate(current.time);
  elements.icon.textContent = icon;
  elements.temperature.innerHTML = `${Math.round(current.temperature_2m)}<span>°C</span>`;
  elements.condition.textContent = description;
  elements.feelsLike.textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
  elements.humidity.textContent = `${current.relative_humidity_2m}%`;
  elements.wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  elements.pressure.textContent = `${Math.round(current.surface_pressure)} hPa`;
  elements.uv.textContent = daily.uv_index_max?.[0] ?? "—";
  elements.sunrise.textContent = formatTime(daily.sunrise?.[0]);
  elements.sunset.textContent = formatTime(daily.sunset?.[0]);
  elements.tip.textContent = getWeatherTip(current.weather_code, current.temperature_2m, current.wind_speed_10m);
  renderForecast(daily);
  elements.content.hidden = false;
  setStatus(`Showing live weather for ${place.name}.`);
}

async function loadPlace(place) {
  elements.content.hidden = true;
  setStatus("Getting the latest weather…");
  try {
    const data = await getWeather(place.latitude, place.longitude);
    renderWeather(place, data);
  } catch (error) {
    setStatus(error.message || "Something went wrong while loading weather.", true);
  }
}

elements.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = elements.input.value.trim();
  if (!city) {
    setStatus("Please enter a city name.", true);
    elements.input.focus();
    return;
  }
  elements.form.querySelector(".search-button").disabled = true;
  try {
    setStatus(`Searching for ${city}…`);
    const place = await searchCity(city);
    await loadPlace(place);
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    elements.form.querySelector(".search-button").disabled = false;
  }
});

elements.locationButton.addEventListener("click", () => {
  if (!("geolocation" in navigator)) {
    setStatus("Your browser does not support location services. Search for a city instead.", true);
    return;
  }
  setStatus("Finding your location…");
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    const place = {
      name: "Your location",
      latitude: coords.latitude,
      longitude: coords.longitude
    };
    await loadPlace(place);
  }, (error) => {
    const messages = {
      1: "Location permission was denied. You can search for a city instead.",
      2: "Your location could not be determined. Try searching for a city.",
      3: "Location request timed out. Please try again."
    };
    setStatus(messages[error.code] || "Unable to get your location.", true);
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
});

// Load a useful starting location so the dashboard is not empty on first visit.
loadPlace({ name: "Abuja", country: "Nigeria", latitude: 9.0765, longitude: 7.3986 });
