// DOM ELEMENT SELECTION
// ================================

// Search Elements
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");

// Date & Time Elements
const currentDate = document.getElementById("current-date");
const currentTime = document.getElementById("current-time");

// Weather Main Elements
const cityName = document.getElementById("city-name");
const country = document.getElementById("country");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weather-condition");
const feelsLike = document.getElementById("feels-like");
const lastUpdated = document.getElementById("last-updated");
const forecastContainer =document.getElementById("forecast-container");

// Weather Details
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const uvIndex = document.getElementById("uv-index");
const visibility = document.getElementById("visibility");
const pressure = document.getElementById("pressure");
const windDirection = document.getElementById("wind-direction");
const cloudiness = document.getElementById("cloudiness");
const minMax = document.getElementById("min-max");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const airQuality = document.getElementById("air-quality");

// Loading & Error
const loading = document.querySelector(".loading");
const errorMessage = document.querySelector(".error-message");

// Recent Search
const historyList = document.getElementById("history-list");

// Recent Search Storage
let searchHistory = JSON.parse(
    localStorage.getItem("skycastHistory")
) || [];


// ================================
// LIVE DATE & TIME
// ================================
function updateDateTime(){
    const now = new Date();
    // Date Format
    const dateOptions = {
        weekday:"long",
        year:"numeric",
        month:"long",
        day:"numeric"
    };

    currentDate.innerHTML =
        now.toLocaleDateString(
            "en-US",
            dateOptions
        );

    // Time Format
    currentTime.innerHTML =
        now.toLocaleTimeString(
            "en-US",
            {
                hour:"2-digit",
                minute:"2-digit",
                second:"2-digit"
            }
        );
}

// Update every second
setInterval(updateDateTime,1000);
// Initial Call
updateDateTime();

// WEATHER API SETUP
const API_KEY = "20853a698b6dfa9de42b9498477239ef";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

// ==========================================
// FETCH WEATHER DATA
// ==========================================
async function getWeather(city){
    
    try{
        loading.style.display = "flex";
        errorMessage.style.display = "none";
        const response = await fetch(
            `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`
        );
        if(!response.ok){
            throw new Error("City not found");
        }
        const data = await response.json();
        
        // Display Weather
        displayWeather(data);

        // Save Search History
        saveSearchHistory(data.name);
        loading.style.display = "none";
        return data;
    }

    catch(error){
        loading.style.display = "none";
        errorMessage.style.display="block";
    }
}

// ==========================================
// SEARCH WEATHER
// ==========================================
searchBtn.addEventListener(
    "click",
    ()=>{
        const city =
        cityInput.value.trim();
        if(city !== ""){
            getWeather(city);
        }
    }
);

cityInput.addEventListener(
    "keypress",
    (event)=>{
        if(event.key==="Enter"){
            const city =
            cityInput.value.trim();
            if(city !== ""){
                getWeather(city);
            }
        }
    }
);

// CURRENT LOCATION BUTTON
// ==========================================
locationBtn.addEventListener(
    "click",
    ()=>{
        getCurrentLocation();
    }
);

// Convert Wind Degree to Direction
// ==========================================
function getWindDirection(degree){
    const directions = [
        "N",
        "NE",
        "E",
        "SE",
        "S",
        "SW",
        "W",
        "NW"
    ];
    const index = Math.round(degree / 45) % 8;
    return directions[index];
}

// ==========================================
// DISPLAY WEATHER DATA
// ==========================================
function displayWeather(data){
    // City & Country
    cityName.innerHTML = data.name;
    country.innerHTML = data.sys.country;

    // Temperature
    temperature.innerHTML = `${Math.round(data.main.temp)}°C`;

    // Weather Condition
    weatherCondition.innerHTML = data.weather[0].main;

    // Update Background
    updateWeatherBackground( data.weather[0].main, data.weather[0].icon );

    // Feels Like
    feelsLike.innerHTML = `Feels Like ${Math.round(data.main.feels_like)}°C`;

    // Last Updated
    lastUpdated.innerHTML = `Updated: ${new Date().toLocaleTimeString()}`;

    // Weather Icon
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    
    // Humidity
    humidity.innerHTML = `${data.main.humidity}%`;

    // Wind Speed
    windSpeed.innerHTML = `${data.wind.speed} km/h`;

    // Visibility
    visibility.innerHTML = `${data.visibility / 1000} km`;

    // Pressure (hPa + atm)
    const pressureATM = (data.main.pressure / 1013.25).toFixed(2);
    pressure.innerHTML = `${data.main.pressure} hPa <br>(${pressureATM} atm)`;

    // Cloudiness
    cloudiness.innerHTML = `${data.clouds.all}%`;

    // Wind Direction
    windDirection.innerHTML = getWindDirection(data.wind.deg);

    // Sunrise
    sunrise.innerHTML =
        new Date(
            data.sys.sunrise * 1000
        ).toLocaleTimeString(
            "en-US",
            {
                hour:"2-digit",
                minute:"2-digit"
            }
        );

    // Sunset
    sunset.innerHTML =
        new Date(
            data.sys.sunset * 1000
        ).toLocaleTimeString(
            "en-US",
            {
                hour:"2-digit",
                minute:"2-digit"
            }
        );

    fetchForecast( data.name );

    // Air Quality
    fetchAirQuality(
        data.coord.lat,
        data.coord.lon
    );

    // UV Index
    fetchUVIndex(
        data.coord.lat,
        data.coord.lon
    );

    // Daily Min / Max Temperature
    fetchMinMax(
        data.coord.lat,
        data.coord.lon
    );
}

// ==========================================
// FETCH FORECAST DATA
// ==========================================
async function fetchForecast(city){
    try{
        const response = await fetch(
            `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric`
        );
        if(!response.ok){
            throw new Error("Forecast data not found");
        }
        const data = await response.json();
        displayForecast(data);
    }

    catch(error){
        console.log(error);
    }
}


// ==========================================
// DAILY MIN / MAX TEMPERATURE USING OPEN-METEO
// ==========================================
async function fetchMinMax(lat, lon){

    try{
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_min,temperature_2m_max&timezone=auto`
        );

        if(!response.ok){
            throw new Error("Min Max data not found");
        }

        const data = await response.json();
        const minTemp = data.daily.temperature_2m_min[0];
        const maxTemp = data.daily.temperature_2m_max[0];
        minMax.innerHTML = `${Math.round(minTemp)}°C / ${Math.round(maxTemp)}°C`;
    }

    catch(error){
        minMax.innerHTML = "N/A";
        console.log(error);
    }
}

// ==========================================
// DISPLAY 5 DAY FORECAST
// ==========================================
function displayForecast(data){
    forecastContainer.innerHTML = "";
    const dailyData = {};

    data.list.forEach(item=>{
        const date =
        item.dt_txt.split(" ")[0];
        if(!dailyData[date]){
            dailyData[date] = [];
        }
        dailyData[date].push(item);
    });

    Object.values(dailyData)
    .slice(1,6)

    .forEach(dayData=>{
        let minTemp = Infinity;
        let maxTemp = -Infinity;
        dayData.forEach(item=>{
            if(item.main.temp_min < minTemp){
                minTemp = item.main.temp_min;
            }
            if(item.main.temp_max > maxTemp){
                maxTemp = item.main.temp_max;
            }
        });

        const item = dayData[0];
        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString(
            "en-US",
            {
                weekday:"short"
            }
        );
        const fullDate = date.toLocaleDateString(
            "en-US",
            {
                month:"short",
                day:"numeric"
            }
        );

        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `
            <h3>${day}</h3>
            <p>
                ${fullDate}
            </p>
            <img 
            src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

            <h4>
                ${item.weather[0].main}
            </h4>

            <h2>
                ${Math.round(item.main.temp)}°C
            </h2>

            <p>
                🌡️ 
                ${Math.round(minTemp)}°C 
                /
                ${Math.round(maxTemp)}°C
            </p>

            <p>
                💧 
                ${item.main.humidity}%
            </p>

            <p>
                💨 
                ${item.wind.speed} km/h
            </p>
        `;
        forecastContainer.appendChild(card);
    });
}

// ==========================================
// AIR QUALITY
// ==========================================
async function fetchAirQuality(lat, lon){
    try{
        const response = await fetch( `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}` );
        const data = await response.json();
        const aqi = data.list[0].main.aqi;
        const quality = {
            1:"Good",
            2:"Fair",
            3:"Moderate",
            4:"Poor",
            5:"Very Poor"
        };
        airQuality.innerHTML =
            quality[aqi];
    }

    catch(error){
        airQuality.innerHTML = "N/A";
        console.log(error);
    }
}

// ==========================================
// UV INDEX USING OPEN-METEO API
// ==========================================
async function fetchUVIndex(lat, lon){
    try{
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=uv_index_max&timezone=auto`
        );
        if(!response.ok){
            throw new Error("UV data not found");
        }
        const data = await response.json();
        const uvValue =
            data.daily.uv_index_max[0];
        uvIndex.innerHTML =
            uvValue;
    }

    catch(error){
        uvIndex.innerHTML = "N/A";
    }
}

// ==========================================
// SAVE SEARCH HISTORY
// ==========================================
function saveSearchHistory(city){
    // Duplicate remove
    searchHistory =
    searchHistory.filter( item => item !== city );

    // Add latest search first
    searchHistory.unshift(city);

    // Maximum 5 cities
    if(searchHistory.length > 5){
        searchHistory.pop();
    }
    localStorage.setItem(
        "skycastHistory",
        JSON.stringify(searchHistory)
    );
    displaySearchHistory();
}

// ==========================================
// DISPLAY SEARCH HISTORY
// ==========================================
function displaySearchHistory(){
    historyList.innerHTML = "";
    searchHistory.forEach(city=>{
        const li =
        document.createElement("li");
        li.innerHTML =
        `<i class="fa-solid fa-location-dot"></i>
        ${city}`;
        li.addEventListener(
            "click",
            ()=>{
                getWeather(city);
            }
        );
        historyList.appendChild(li);
    });
}

// Load Previous History
displaySearchHistory();

// ==========================================
// CURRENT LOCATION WEATHER
// ==========================================
function getCurrentLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(
            async function(position){
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                try{
                    loading.style.display="flex";
                    const response =
                    await fetch(
                    `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
                    );
                    const data =
                    await response.json();
                    console.log(
                        "Location Weather:",
                        data
                    );
                    displayWeather(data);
                    saveSearchHistory(
                        data.name
                    );
                    loading.style.display="none";
                }

                catch(error){
                    console.log(error);
                    errorMessage.style.display="block";
                    loading.style.display="none";
                }
            },

            function(error){
                alert(
                "Location permission denied!"
                );
            }
        );
    }

    else{
        alert(
        "Geolocation is not supported!"
        );
    }
}

// ==========================================
// DYNAMIC WEATHER BACKGROUND
// ==========================================
function updateWeatherBackground(condition, icon){
    const isNight = icon.endsWith("n");

    // Remove previous classes
    document.body.classList.remove(
        "sunny",
        "cloudy",
        "rain",
        "storm",
        "mist",
        "snow",
        "night"
    );

    condition = condition.toLowerCase();

    if(condition === "clear"){
        if(isNight){
            document.body.classList.add("night");
        }

        else{
            document.body.classList.add("sunny");
        }
    }

    else if(condition === "clouds"){
        if(isNight){
            document.body.classList.add("night");
        }

        else{
            document.body.classList.add("cloudy");
        }
    }

    else if(
        condition.includes("rain")
    ){
        document.body.classList.add(
            "rain"
        );
    }

    else if(
        condition.includes("thunder")
    ){
        document.body.classList.add(
            "storm"
        );
    }

    else if(
        condition.includes("snow")
    ){
        document.body.classList.add(
            "snow"
        );
    }

    else if(
        condition.includes("mist") ||
        condition.includes("fog")
    ){
        document.body.classList.add(
            "mist"
        );
    }

    else{
        document.body.classList.add(
            "cloudy"
        );
    }
}