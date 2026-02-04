// WeatherAPI.com API key (Get your free API key from weatherapi.com)
const API_KEY = '517752d6f0044726b7f145631260402'; // Replace this with your actual API key
const API_URL = 'https://api.weatherapi.com/v1/current.json';

// Function to display current date
function updateDate() {
    const dateElement = document.getElementById('date');
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = now.toLocaleDateString('en-US', options);
}

// Function to show/hide elements
function showLoading() {
    document.getElementById('loading').classList.add('active');
    document.getElementById('weatherInfo').classList.remove('active');
    document.getElementById('error').classList.remove('active');
}

function showError(message) {
    const errorElement = document.getElementById('error');
    errorElement.textContent = message;
    errorElement.classList.add('active');
    document.getElementById('loading').classList.remove('active');
    document.getElementById('weatherInfo').classList.remove('active');
}

function showWeather() {
    document.getElementById('weatherInfo').classList.add('active');
    document.getElementById('loading').classList.remove('active');
    document.getElementById('error').classList.remove('active');
}

// Function to fetch weather data
async function fetchWeather(query) {
    try {
        showLoading();
        const url = `${API_URL}?key=${API_KEY}&q=${query}&aqi=no`;
        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json();
            if (response.status === 400) {
                throw new Error('City not found. Please try again.');
            } else if (response.status === 401 || response.status === 403) {
                throw new Error('Invalid API key. Please check your API key.');
            } else {
                throw new Error(errorData.error?.message || 'Failed to fetch weather data.');
            }
        }
        
        const data = await response.json();
        displayWeather(data);
    } catch (error) {
        showError(error.message);
    }
}

// Function to display weather data
function displayWeather(data) {
    document.getElementById('cityName').textContent = `${data.location.name}, ${data.location.country}`;
    document.getElementById('temperature').textContent = `${Math.round(data.current.temp_c)}°C`;
    document.getElementById('description').textContent = data.current.condition.text;
    document.getElementById('feelsLike').textContent = `${Math.round(data.current.feelslike_c)}°C`;
    document.getElementById('humidity').textContent = `${data.current.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.current.wind_kph} km/h`;
    document.getElementById('pressure').textContent = `${data.current.pressure_mb} mb`;
    
    // Set weather icon
    document.getElementById('weatherIcon').src = `https:${data.current.condition.icon}`;
    
    updateDate();
    showWeather();
}

// Function to get weather by city name
function getWeatherByCity() {
    const city = document.getElementById('cityInput').value.trim();
    
    if (city === '') {
        showError('Please enter a city name.');
        return;
    }
    
    fetchWeather(city);
}

// Function to get weather by user's location
function getWeatherByLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const query = `${latitude},${longitude}`;
                fetchWeather(query);
            },
            (error) => {
                showError('Unable to retrieve your location. Please enter a city name.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
}

// Allow Enter key to search
document.getElementById('cityInput').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        getWeatherByCity();
    }
});

// Load default city on page load (optional)
window.addEventListener('load', () => {
    // You can uncomment the line below to load a default city
    // document.getElementById('cityInput').value = 'London';
    // getWeatherByCity();
});