
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");

const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");

const cityName = document.querySelector(".city-name");
const temperature = document.querySelector(".current-temp");
const condition = document.querySelector(".weather-condition");
const weatherTime = document.querySelector(".weather-time");

const windSpeed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");
const feelsLike = document.getElementById("feels-like");

const forecastContainer =
    document.getElementById("forecast-container");

const statusMessage =
    document.getElementById("status-message");

const celsiusBtn = document.getElementById("celsius-btn");
const fahrenheitBtn = document.getElementById("fahrenheit-btn");

const saveCityBtn = document.getElementById("save-city-btn");

const favoritesContainer =
    document.getElementById("favorites-container");

const favoritesCount =
    document.getElementById("favorites-count");

const favoritesEmpty =
    document.getElementById("favorites-empty");

// ==========================================
// 2. API URLS
// ==========================================

const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";

// ==========================================
// 3. LOCAL STORAGE KEYS
// ==========================================

const FAVORITES_KEY = "weatherFavorites";

const LAST_CITY_KEY = "lastWeatherCity";

const UNIT_KEY = "weatherTemperatureUnit";

// ==========================================
// 4. GLOBAL VARIABLES
// ==========================================

let currentWeatherData = null;

let currentCity = null;

let selectedUnit = "C";

let favoriteCities = [];

let isLoading = false;

// ==========================================
// 5. LOAD SAVED DATA
// ==========================================

function loadSavedData() {

    // Load favourite cities

    try {

        const savedFavorites =
            localStorage.getItem(FAVORITES_KEY);

        const parsedFavorites =
            savedFavorites ? JSON.parse(savedFavorites) : [];

        favoriteCities = Array.isArray(parsedFavorites)
            ? parsedFavorites.filter(city =>
                city &&
                typeof city.name === "string" &&
                Number.isFinite(city.latitude) &&
                Number.isFinite(city.longitude)
            )
            : [];

    }

    catch (error) {

        console.error("Favorites loading error:", error);

        favoriteCities = [];

    }

    // Load temperature unit

    const savedUnit = localStorage.getItem(UNIT_KEY);

    selectedUnit =
        savedUnit === "F" ? "F" : "C";

}

// ==========================================
// 6. SAVE DATA TO LOCAL STORAGE
// ==========================================

function saveFavoritesToStorage() {

    try {

        localStorage.setItem(
            FAVORITES_KEY,
            JSON.stringify(favoriteCities)
        );

    }

    catch (error) {

        console.error("Unable to save favorites:", error);

        showStatus(
            "Unable to save favourites in this browser.",
            "error"
        );

    }

}

function saveUnitToStorage() {

    try {

        localStorage.setItem(
            UNIT_KEY,
            selectedUnit
        );

    }

    catch (error) {

        console.error("Unable to save temperature unit:", error);

    }

}

function saveLastCityToStorage(city) {

    try {

        localStorage.setItem(
            LAST_CITY_KEY,
            JSON.stringify(city)
        );

    }

    catch (error) {

        console.error("Unable to save last city:", error);

    }

}

// ==========================================
// 7. GET CITY COORDINATES
// ==========================================

async function getCoordinates(city) {

    const url = new URL(GEOCODING_API);

    url.search = new URLSearchParams({
        name: city,
        count: "1",
        language: "en",
        format: "json"
    });

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error("Unable to find city information.");

    }

    const data = await response.json();

    console.log("Geocoding API Response:", data);

    if (!data.results || data.results.length === 0) {

        return null;

    }

    return data.results[0];

}

// ==========================================
// 8. GET LIVE WEATHER DATA
// ==========================================

async function getWeather(lat, lon) {

    const url = new URL(WEATHER_API);

    url.search = new URLSearchParams({

        latitude: lat,
        longitude: lon,

        current:
            "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",

        daily:
            "weather_code,temperature_2m_max,temperature_2m_min",

        timezone: "auto",

        forecast_days: "7"

    });

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error("Unable to fetch weather data.");

    }

    const data = await response.json();

    console.log("Weather API Response:", data);

    if (!data.current || !data.daily) {

        throw new Error("Weather data is incomplete.");

    }

    return data;

}

// ==========================================
// 9. WEATHER CODE TO EMOJI
// ==========================================

function getWeatherEmoji(code) {

    if (code === 0) return "☀️";

    if (code === 1) return "🌤️";

    if (code === 2) return "⛅";

    if (code === 3) return "☁️";

    if (code === 45 || code === 48) return "🌫️";

    if (code >= 51 && code <= 57) return "🌦️";

    if (code >= 61 && code <= 67) return "🌧️";

    if (code >= 71 && code <= 77) return "❄️";

    if (code >= 80 && code <= 82) return "🌦️";

    if (code === 85 || code === 86) return "🌨️";

    if (code >= 95 && code <= 99) return "⛈️";

    return "🌡️";

}

// ==========================================
// 10. WEATHER CODE TO DESCRIPTION
// ==========================================

function getWeatherDescription(code) {

    const descriptions = {

        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",

        45: "Fog",
        48: "Depositing Rime Fog",

        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",
        56: "Freezing Drizzle",
        57: "Dense Freezing Drizzle",

        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        66: "Freezing Rain",
        67: "Heavy Freezing Rain",

        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        77: "Snow Grains",

        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Violent Rain Showers",

        85: "Snow Showers",
        86: "Heavy Snow Showers",

        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Severe Thunderstorm with Hail"

    };

    return descriptions[code] || "Unknown Weather";

}

// ==========================================
// 11. TEMPERATURE CONVERSION
// ==========================================

function convertTemperature(value) {

    if (selectedUnit === "F") {

        return (value * 9 / 5) + 32;

    }

    return value;

}

function formatTemperature(value) {

    return `${Math.round(convertTemperature(value))}°${selectedUnit}`;

}

// ==========================================
// 12. STATUS MESSAGE
// ==========================================

function showStatus(message, type) {

    statusMessage.textContent = message;

    statusMessage.className =
        "status-message " + type;

    statusMessage.hidden = false;

}

function hideStatus() {

    statusMessage.textContent = "";

    statusMessage.className = "status-message";

    statusMessage.hidden = true;

}

// ==========================================
// 13. LOADING STATE
// ==========================================

function setLoading(loading) {

    isLoading = loading;

    searchBtn.disabled = loading;

    locationBtn.disabled = loading;

    searchBtn.textContent =
        loading ? "Loading..." : "Search";

    if (loading) {

        showStatus(
            "Fetching live weather data...",
            "loading"
        );

    }

}

// ==========================================
// 14. DISPLAY CURRENT WEATHER
// ==========================================

function displayWeather(data) {

    const current = data.current;

    const emoji =
        getWeatherEmoji(current.weather_code);

    const description =
        getWeatherDescription(current.weather_code);

    cityName.textContent = data.city;

    condition.textContent =
        `${emoji} ${description}`;

    temperature.textContent =
        formatTemperature(current.temperature_2m);

    windSpeed.textContent =
        `💨 Wind Speed: ${current.wind_speed_10m} km/h`;

    humidity.textContent =
        `💧 Humidity: ${current.relative_humidity_2m}%`;

    feelsLike.textContent =
        `🌡️ Feels Like: ${formatTemperature(current.apparent_temperature)}`;

    weatherTime.textContent =
        `Local Time: ${current.time.replace("T", " ")}`;

}

// ==========================================
// 15. DISPLAY SEVEN-DAY FORECAST
// ==========================================

function renderForecast(daily) {

    forecastContainer.innerHTML = "";

    daily.time.forEach(function(date, index) {

        const card = document.createElement("div");

        card.className = "forecast-card";

        // DAY NAME

        const dayName = document.createElement("h3");

        const dateObject =
            new Date(date + "T12:00:00");

        dayName.textContent =
            dateObject.toLocaleDateString("en-US", {
                weekday: "short"
            });

        // WEATHER ICON

        const icon = document.createElement("p");

        icon.className = "forecast-icon";

        icon.textContent =
            getWeatherEmoji(daily.weather_code[index]);

        // MAXIMUM TEMPERATURE

        const maxTemp = document.createElement("p");

        maxTemp.className = "max-temp";

        maxTemp.textContent =
            `Max: ${formatTemperature(daily.temperature_2m_max[index])}`;

        // MINIMUM TEMPERATURE

        const minTemp = document.createElement("p");

        minTemp.className = "min-temp";

        minTemp.textContent =
            `Min: ${formatTemperature(daily.temperature_2m_min[index])}`;

        // ADD ELEMENTS TO CARD

        card.appendChild(dayName);

        card.appendChild(icon);

        card.appendChild(maxTemp);

        card.appendChild(minTemp);

        forecastContainer.appendChild(card);

    });

}

// ==========================================
// 16. UPDATE DASHBOARD
// ==========================================

function updateDashboard(data) {

    currentWeatherData = data;

    displayWeather(data);

    renderForecast(data.daily);

}

// ==========================================
// 17. SEARCH CITY
// ==========================================

async function searchCity(city) {

    if (isLoading) return;

    if (!city.trim()) {

        showStatus(
            "Please enter a city name.",
            "error"
        );

        return;

    }

    setLoading(true);

    saveCityBtn.disabled = true;

    try {

        // GET CITY COORDINATES

        const location =
            await getCoordinates(city);

        if (!location) {

            showStatus(
                "City not found. Please enter a valid city name.",
                "error"
            );

            return;

        }

        // GET WEATHER DATA

        await loadWeatherByCoordinates(
            location.latitude,
            location.longitude,
            [
                location.name,
                location.admin1,
                location.country
            ].filter(Boolean).join(", "),
            true
        );

    }

    catch (error) {

        console.error("Search Error:", error);

        showStatus(
            "Unable to connect. Please check your internet connection.",
            "error"
        );

    }

    finally {

        setLoading(false);

    }

}

// ==========================================
// 18. LOAD WEATHER USING COORDINATES
// ==========================================

async function loadWeatherByCoordinates(
    latitude,
    longitude,
    name,
    remember = true
) {

    const weather = await getWeather(
        latitude,
        longitude
    );

    const formattedData = {

        city: name,

        current: weather.current,

        daily: weather.daily

    };

    const cityInfo = {

        name: name,

        latitude: latitude,

        longitude: longitude

    };

    // UPDATE CURRENT CITY

    currentCity = cityInfo;

    // UPDATE DASHBOARD

    updateDashboard(formattedData);

    // ENABLE SAVE BUTTON

    saveCityBtn.disabled = false;

    saveCityBtn.textContent = "♡ Save City";

    // REMEMBER LAST SEARCHED CITY

    if (remember) {

        saveLastCityToStorage(cityInfo);

    }

    showStatus(
        "Weather updated successfully!",
        "success"
    );

}

// ==========================================
// 19. SEARCH FORM EVENT
// ==========================================

weatherForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    searchCity(city);

});

// ==========================================
// 20. SAVE CITY TO FAVOURITES
// ==========================================

function saveFavoriteCity() {

    if (!currentCity || isLoading) return;

    // CHECK DUPLICATES

    const alreadyExists = favoriteCities.some(function(city) {

        const sameCoordinates =
            Math.abs(city.latitude - currentCity.latitude) < 0.0001 &&
            Math.abs(city.longitude - currentCity.longitude) < 0.0001;

        const sameName =
            city.name.toLowerCase() ===
            currentCity.name.toLowerCase();

        return sameCoordinates || sameName;

    });

    if (alreadyExists) {

        showStatus(
            "This city is already in your favourites!",
            "error"
        );

        return;

    }

    // ADD CITY TO ARRAY

    favoriteCities.push({

        name: currentCity.name,

        latitude: currentCity.latitude,

        longitude: currentCity.longitude

    });

    // SAVE TO LOCAL STORAGE

    saveFavoritesToStorage();

    // UPDATE FAVOURITES DISPLAY

    renderFavorites();

    showStatus(
        "City added to your favourites!",
        "success"
    );

}

saveCityBtn.addEventListener(
    "click",
    saveFavoriteCity
);

// ==========================================
// 21. RENDER FAVOURITE CITIES
// ==========================================

function renderFavorites() {

    favoritesContainer.innerHTML = "";

    favoritesCount.textContent =
        `${favoriteCities.length} Saved`;

    favoritesEmpty.hidden =
        favoriteCities.length > 0;

    favoriteCities.forEach(function(city, index) {

        // MAIN CHIP

        const chip = document.createElement("div");

        chip.className = "favorite-chip";

        // LOAD CITY BUTTON

        const loadButton = document.createElement("button");

        loadButton.type = "button";

        loadButton.className = "favorite-load-btn";

        loadButton.textContent = `📍 ${city.name}`;

        loadButton.setAttribute(
            "aria-label",
            `Load weather for ${city.name}`
        );

        loadButton.addEventListener("click", async function() {

            if (isLoading) return;

            setLoading(true);

            try {

                await loadWeatherByCoordinates(
                    city.latitude,
                    city.longitude,
                    city.name
                );

            }

            catch (error) {

                console.error(error);

                showStatus(
                    "Unable to load this favourite city. Please try again.",
                    "error"
                );

            }

            finally {

                setLoading(false);

            }

        });

        // REMOVE BUTTON

        const removeButton =
            document.createElement("button");

        removeButton.type = "button";

        removeButton.className = "remove-favorite-btn";

        removeButton.textContent = "×";

        removeButton.setAttribute(
            "aria-label",
            `Remove ${city.name} from favourites`
        );

        removeButton.addEventListener("click", function() {

            favoriteCities.splice(index, 1);

            saveFavoritesToStorage();

            renderFavorites();

            showStatus(
                `${city.name} removed from favourites.`,
                "success"
            );

        });

        // ADD BUTTONS TO CHIP

        chip.appendChild(loadButton);

        chip.appendChild(removeButton);

        // ADD CHIP TO CONTAINER

        favoritesContainer.appendChild(chip);

    });

}

// ==========================================
// 22. CELSIUS BUTTON
// ==========================================

celsiusBtn.addEventListener("click", function() {

    selectedUnit = "C";

    saveUnitToStorage();

    celsiusBtn.classList.add("active");

    fahrenheitBtn.classList.remove("active");

    celsiusBtn.setAttribute("aria-pressed", "true");

    fahrenheitBtn.setAttribute("aria-pressed", "false");

    if (currentWeatherData) {

        updateDashboard(currentWeatherData);

    }

});

// ==========================================
// 23. FAHRENHEIT BUTTON
// ==========================================

fahrenheitBtn.addEventListener("click", function() {

    selectedUnit = "F";

    saveUnitToStorage();

    fahrenheitBtn.classList.add("active");

    celsiusBtn.classList.remove("active");

    fahrenheitBtn.setAttribute("aria-pressed", "true");

    celsiusBtn.setAttribute("aria-pressed", "false");

    if (currentWeatherData) {

        updateDashboard(currentWeatherData);

    }

});

// ==========================================
// 24. USE MY LOCATION
// ==========================================

locationBtn.addEventListener("click", function() {

    if (isLoading) return;

    if (!navigator.geolocation) {

        showStatus(
            "Geolocation is not supported by your browser.",
            "error"
        );

        return;

    }

    setLoading(true);

    saveCityBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(

        async function(position) {

            try {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;

                await loadWeatherByCoordinates(
                    latitude,
                    longitude,
                    "Your Current Location"
                );

            }

            catch (error) {

                console.error(error);

                showStatus(
                    "Unable to fetch your location weather.",
                    "error"
                );

            }

            finally {

                setLoading(false);

            }

        },

        function(error) {

            setLoading(false);

            let message =
                "Unable to access your location.";

            if (error.code === 1) {

                message = "Location permission was denied.";

            } else if (error.code === 2) {

                message = "Your location is unavailable.";

            } else if (error.code === 3) {

                message = "Location request timed out.";

            }

            showStatus(message, "error");

        },

        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }

    );

});

// ==========================================
// 25. RESTORE LAST SEARCHED CITY
// ==========================================

async function restoreLastCity() {

    let lastCity = null;

    try {

        const savedCity =
            localStorage.getItem(LAST_CITY_KEY);

        lastCity = savedCity
            ? JSON.parse(savedCity)
            : null;

    }

    catch (error) {

        console.error("Last city loading error:", error);

    }

    if (
        lastCity &&
        typeof lastCity.name === "string" &&
        Number.isFinite(lastCity.latitude) &&
        Number.isFinite(lastCity.longitude)
    ) {

        setLoading(true);

        try {

            await loadWeatherByCoordinates(
                lastCity.latitude,
                lastCity.longitude,
                lastCity.name,
                false
            );

        }

        catch (error) {

            console.error("Restore error:", error);

            showStatus(
                "Could not restore your last city. Search again.",
                "error"
            );

        }

        finally {

            setLoading(false);

        }

    } else {

        searchCity("Hyderabad");

    }

}

// ==========================================
// 26. INITIALIZE APPLICATION
// ==========================================

async function initializeApp() {

    // LOAD SAVED SETTINGS

    loadSavedData();

    // RESTORE TEMPERATURE BUTTON

    if (selectedUnit === "F") {

        fahrenheitBtn.classList.add("active");

        celsiusBtn.classList.remove("active");

        fahrenheitBtn.setAttribute("aria-pressed", "true");

        celsiusBtn.setAttribute("aria-pressed", "false");

    } else {

        celsiusBtn.classList.add("active");

        fahrenheitBtn.classList.remove("active");

        celsiusBtn.setAttribute("aria-pressed", "true");

        fahrenheitBtn.setAttribute("aria-pressed", "false");

    }

    // DISPLAY SAVED FAVOURITES

    renderFavorites();

    // RESTORE LAST SEARCHED CITY

    await restoreLastCity();

}

// ==========================================
// 27. START APPLICATION
// ==========================================

initializeApp();
