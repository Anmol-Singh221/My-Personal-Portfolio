let cityInput = document.getElementById("city");

// Search when pressing Enter
cityInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    getWeather();
  }
});

// Live clock in the header — updates every second
function updateClock() {
  let now = new Date();
  let options = { weekday: "long", hour: "2-digit", minute: "2-digit" };
  document.getElementById("liveClock").innerText =
    now.toLocaleDateString("en-US", options);
}
setInterval(updateClock, 1000);
updateClock();

// Converts a unix timestamp (like sunrise/sunset) into a readable time
function formatTime(unixTimestamp) {
  let date = new Date(unixTimestamp * 1000);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

async function getWeather(cityFromChip) {
  // If a quick-select chip was clicked, use that city and fill the input too
  let city = cityFromChip || cityInput.value.trim() || "Chandigarh";
  cityInput.value = city;

  let apiKey = "5a34dacbe47949bbdf1da327de707214";
  let url =
    "https://api.openweathermap.org/data/2.5/weather?q=" +
    city +
    "&appid=" +
    apiKey +
    "&units=metric";

  let loading = document.getElementById("loading");
  let box = document.getElementById("weatherBox");
  let error = document.getElementById("error");

  loading.classList.remove("hidden");
  box.classList.add("hidden");
  error.innerText = "";

  try {
    let res = await fetch(url);
    let data = await res.json();

    if (data.cod != 200) {
  error.innerText = "Error " + data.cod + ": " + data.message;
  loading.classList.add("hidden");
  return;
}

    // Date shown inside the card
    document.getElementById("dateNow").innerText =
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });

    // Basic info
    document.getElementById("cityName").innerText =
      data.name + ", " + data.sys.country;
    document.getElementById("temp").innerText =
      Math.round(data.main.temp) + "°C";
    document.getElementById("desc").innerText = data.weather[0].description;

    // High / Low
    document.getElementById("tempMax").innerText =
      "H: " + Math.round(data.main.temp_max) + "°C";
    document.getElementById("tempMin").innerText =
      "L: " + Math.round(data.main.temp_min) + "°C";

    // Extra stats
    document.getElementById("feelsLike").innerText =
      Math.round(data.main.feels_like) + "°C";
    document.getElementById("humidity").innerText = data.main.humidity + "%";
    document.getElementById("wind").innerText = data.wind.speed + " m/s";
    document.getElementById("pressure").innerText = data.main.pressure + " hPa";
    document.getElementById("sunrise").innerText = formatTime(data.sys.sunrise);
    document.getElementById("sunset").innerText = formatTime(data.sys.sunset);

    // Icon
    let icon = data.weather[0].icon;
    document.getElementById("icon").src =
      "https://openweathermap.org/img/wn/" + icon + "@2x.png";

    box.classList.remove("hidden");

    // Change background based on weather type
    let weather = data.weather[0].main.toLowerCase();
    let body = document.getElementById("body");
    body.className = ""; // reset previous weather class

    if (weather.includes("clear")) {
      body.classList.add("sunny");
    } else if (weather.includes("rain") || weather.includes("drizzle")) {
      body.classList.add("rain");
    } else if (weather.includes("snow")) {
      body.classList.add("snow");
    } else if (weather.includes("thunderstorm")) {
      body.classList.add("storm");
    } else {
      body.classList.add("cloud");
    }
  } catch (e) {
    error.innerText = "Something went wrong. Please try again.";
  }

  loading.classList.add("hidden");
}

// Load a default city on page open so it's not blank
getWeather();