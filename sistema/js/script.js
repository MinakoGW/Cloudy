import {criarToast} from "./toast.js";

const searchForm = document.querySelector("#search-form");
const searchResults = document.querySelector("#search-results");
const currentWeatherPanel = document.querySelector("#current-weather-panel");
let currentWeather = [];
let temp = 0;
let windSpeed = 0;
const toast = criarToast();
  searchForm.addEventListener("submit", async(event) => {
    event.preventDefault();
    const dados = Object.fromEntries(new FormData(searchForm));  

    const city = dados.city.trim();
    if(city === "") {
      toast.show("error", "Por favor, insira o nome de uma cidade.");
      return;
    }
    toast.show("success", 'SUCESSO!');
    
    try {
      const results = await getDataFromCity(city);
      console.log(results);
      displayResults(results);        
    }
    catch (error) {
      toast.show("error", "Erro ao buscar dados da cidade.");
    }
     
    
  });

async function getDataFromCity(dados) {
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${dados}&count=10&language=pt`).then((res) => res.json())
  return response.results ?? [];
}

function displayResults(results) {
  searchResults.innerHTML = "";
  results.forEach((result) => {
    console.log(result)
    const card = document.createElement("div");
    card.innerHTML = `<h3>${result.name}</h3>
    ${result.admin1} - ${result.country}</h4>
    `
    card.addEventListener("click", () => {
      getForecastFromCity(result);
    });
    searchResults.appendChild(card);
  })
}

async function getForecastFromCity(dados) {
  let latitude = Number(dados.latitude);
  let longitude = Number(dados.longitude);
  
  const response = await fetch (`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=${dados.timezone}`).then((res) => res.json());
  console.log(response);

  for(const key in response.current_weather) {
    if(key === "temperature") {
      temp = Math.round(response.current_weather[key]);
      currentWeather.push(temp);
    }
    if(key === "windspeed") {
      windSpeed = Math.round(response.current_weather[key]);
      currentWeather.push(windSpeed);
    }
    
  }
  displayCurrentWeather(currentWeather);
  
}

function displayCurrentWeather(data) {
  const cardCurrentWeather = document.createElement("div");
  cardCurrentWeather.innerHTML = `<h3>Temperatura atual: ${data[0]}°C<br>
  </h3><p>Velocidade do vento: ${data[1]} km/h</p>`;
  currentWeatherPanel.innerHTML = "";
  currentWeatherPanel.appendChild(cardCurrentWeather);
}

