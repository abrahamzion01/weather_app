# SkyCast Weather App

A responsive weather dashboard built with **HTML, CSS and vanilla JavaScript**. It uses the free Open-Meteo APIs, so no API key or backend is required.

## Features

- Search for a city anywhere in the world.
- View current temperature, feels-like temperature, humidity, wind speed and pressure.
- Five-day forecast with weather descriptions and high/low temperatures.
- Sunrise, sunset and daily maximum UV index.
- Use your device's current location (browser permission required).
- Helpful weather tips based on current conditions.
- Responsive layout for desktop, tablet and mobile.
- Starts with Abuja, Nigeria as the default location.

## Run locally

1. Download or clone the repository.
2. Open the project folder in VS Code.
3. Start a local development server (for example, the **Live Server** extension in VS Code).
4. Open the local address provided by Live Server.

You can also deploy the three app files (`index.html`, `style.css`, `script.js`) to GitHub Pages.

## APIs

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Weather data provided by [Open-Meteo](https://open-meteo.com/).

## Project structure

```text
weather_app/
├── index.html
├── style.css
├── script.js
└── README.md
```
