
// 1. Select HTML Elements

const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");

const cityName = document.querySelector(".city-name");
const temp = document.querySelector(".current-temp");
const condition = document.querySelector(".weather-condition");

const weatherDetails = document.querySelectorAll(".weather-details p");
const forecastCards = document.querySelectorAll(".forecast-card");

// 2. Sample Weather Data

const weatherData = {
    hyderabad: {
        city: "Hyderabad",
        temperature: "32°C",
        condition: "Sunny ☀️",
        wind: "12 km/h",
        humidity: "45%"
    },

    mumbai: {
        city: "Mumbai",
        temperature: "29°C",
        condition: "Cloudy ☁️",
        wind: "15 km/h",
        humidity: "70%"
    },

    delhi: {
        city: "Delhi",
        temperature: "25°C",
        condition: "Hazy 🌫️",
        wind: "10 km/h",
        humidity: "55%"
    },

    bengaluru: {
        city: "Bengaluru",
        temperature: "27°C",
        condition: "Partly Cloudy ⛅",
        wind: "9 km/h",
        humidity: "60%"
    }
};

// 3. Seven-Day Forecast Data

const forecastData = [
    { day: "Monday", icon: "☀️", max: "32°C", min: "24°C" },
    { day: "Tuesday", icon: "☁️", max: "30°C", min: "23°C" },
    { day: "Wednesday", icon: "🌧️", max: "28°C", min: "22°C" },
    { day: "Thursday", icon: "⛅", max: "31°C", min: "24°C" },
    { day: "Friday", icon: "☀️", max: "33°C", min: "25°C" },
    { day: "Saturday", icon: "🌦️", max: "29°C", min: "22°C" },
    { day: "Sunday", icon: "🌤️", max: "30°C", min: "23°C" }
];

// 4. Display Current Weather

function displayWeather(data) {

    cityName.textContent = data.city;
    temp.textContent = data.temperature;
    condition.textContent = data.condition;

    weatherDetails[0].textContent = "💨 Wind Speed: " + data.wind;
    weatherDetails[1].textContent = "💧 Humidity: " + data.humidity;

}

// 5. Display Forecast

function displayForecast() {

    forecastCards.forEach(function(card, index) {

        const forecast = forecastData[index];

        const day = card.querySelector("h3");
        const icon = card.querySelector("p");
        const maxTemp = card.querySelector(".max-temp");
        const minTemp = card.querySelector(".min-temp");

        day.textContent = forecast.day;
        icon.textContent = forecast.icon;
        maxTemp.textContent = forecast.max;
        minTemp.textContent = forecast.min;

    });

}

// 6. Search City Functionality

weatherForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const searchedCity = cityInput.value.trim().toLowerCase();

    if (searchedCity === "") {
        alert("Please enter a city name!");
        return;
    }

    const data = weatherData[searchedCity];

    if (data) {

        displayWeather(data);
        displayForecast();

        console.log("Weather updated:", data.city);

    } else {

        alert("Sorry! Weather data not available for this city.");

    }

});

// 7. Initial Display

displayWeather(weatherData.hyderabad);
displayForecast();