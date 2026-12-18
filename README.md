# Weather App

Weather app written in pure HTML, CSS, and JavaScript that fetches live weather data from the OpenWeatherMap API. Features geolocation support, local storage persistence, responsive mobile design, and accessible semantic markup.

---

## Features

* **Current Location (GPS):** Automatically detects your coordinates using the browser's Geolocation API and adds the local weather.
* **Manual Search (Modal):** Click **ADD** to open an accessible modal dialog where you can type any city name.
* **Persistent Storage:** All added locations are saved in `localStorage` so they remain available after refreshing or reopening the browser.
* **Live Weather Details:** Displays current temperature, weather condition icon and description, "Feels like" temperature, humidity, and wind speed.
* **Refresh & Remove:** Quickly update or delete individual location cards.

---

## Project Structure

Place all three files in the same folder:

* `index.html` — Semantic HTML structure, navbar, weather container, mobile floating buttons, and modal dialog.
* `style.css` — Responsive layout, color variables, focus states, and mobile breakpoints.
* `app.js` — OpenWeatherMap API integration, geolocation handling, `localStorage` persistence, and DOM rendering.

---

## Getting Started

1. Get a free API key from [OpenWeatherMap](https://openweathermap.org/api).
2. Open `app.js` and replace the placeholder with your key:

   ```javascript
   const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
   ```
3. Open `index.html` in any modern web browser.

---

## How Data Is Fetched from OpenWeatherMap

The application uses the native `fetch()` API to request data from the **Current Weather Data** endpoint:

```text
https://api.openweathermap.org/data/2.5/weather
```

* **By City Name:** Sends `?q={city}&units=metric&appid={API_KEY}`.
* **By Coordinates (GPS):** Sends `?lat={lat}&lon={lon}&units=metric&appid={API_KEY}`.
* **By City ID (Refresh):** Sends `?id={id}&units=metric&appid={API_KEY}`.

The JSON response is normalized into a clean object containing the city name, country code, temperature (rounded to `°C`), feels-like temperature, humidity (`%`), wind speed (converted from `m/s` to `km/h`), weather description, and icon code. Errors (such as `404` city not found or `401` invalid API key) are caught and displayed in an accessible status banner.

*Weather data provided by [OpenWeatherMap](https://openweathermap.org/).*

---

## Responsive UI

The layout adapts seamlessly across screen sizes using CSS Grid and a mobile media query (`max-width: 640px`):

* **Desktop / Tablet (`> 640px`):**
  * The top blue navbar displays the **GPS** button (left), **Weather App** title (center), and **ADD** button (right).
  * Weather cards automatically arrange into a flexible grid using `repeat(auto-fill, minmax(290px, 1fr))`.
* **Smartphones (`≤ 640px`):**
  * The navbar buttons are hidden to keep the header clean and centered.
  * Two **Floating Action Buttons (FABs)** appear at the bottom corners of the screen (GPS on the left, ADD on the right) for easy thumb reach.
  * Bottom padding is added to the main container so cards are never obscured by the floating buttons.

---

## Accessibility

This app is built with web accessibility best practices in mind:

* **Semantic HTML:** Uses `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<dl>`/`<dt>`/`<dd>`, and native `<dialog>` for the modal.
* **Skip Link & Keyboard Navigation:** Includes a "Skip to main content" link and high-visibility focus rings (`:focus-visible`) on all interactive elements.
* **ARIA Labels & Live Regions:**
  * Icon-only buttons (such as refresh, remove, and mobile FABs) include descriptive `aria-label` attributes.
  * Status notifications use `role="status"` with `aria-live="polite"`, and form validation errors use `role="alert"`.
* **Decorative Weather Icons:** Alt text has been removed from the weather condition icons because the exact weather description is already displayed right next to each icon (avoiding redundant announcements for screen reader users).
* **Color Contrast:** Uses a high-contrast color palette (dark blue navbar with white text, dark body text on light backgrounds) meeting WCAG AA/AAA guidelines.
* **Note on Automated Alerts:** The large temperature readout uses a `<p>` tag rather than a heading tag (`<h3>`), because it is a data value rather than a section title. Any "possible heading" alert in tools like WAVE is an intentional false positive.

---

## License

This project is licensed under the **MIT License** — see the `LICENSE` file for details.

---

## Author

* **Damian Filimoniuk** — [GitHub Profile](https://github.com/damianfilimoniuk)