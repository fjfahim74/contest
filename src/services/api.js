const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const UNSPLASH_API_KEY = import.meta.env.VITE_UNSPLASH_API_KEY;

const WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const COUNTRY_BASE_URL = 'https://restcountries.com/v3.1';

// ---------------- WEATHER ----------------
export const fetchWeatherData = async (city) => {
    try {
        const res = await fetch(
            `${WEATHER_BASE_URL}/weather?q=${city}&units=metric&appid=${WEATHER_API_KEY}`
        );

        if (!res.ok) throw new Error("Weather API failed");
        return await res.json();

    } catch (err) {
        console.error("Weather fetch error:", err);
        return null;
    }
};

export const fetchWeatherByCoords = async (lat, lon) => {
    try {
        const res = await fetch(
            `${WEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${WEATHER_API_KEY}`
        );

        if (!res.ok) throw new Error("Weather API failed");
        return await res.json();

    } catch (err) {
        console.error("Coords fetch error:", err);
        return null;
    }
};

export const fetchForecastData = async (city) => {
    try {
        const res = await fetch(
            `${WEATHER_BASE_URL}/forecast?q=${city}&units=metric&appid=${WEATHER_API_KEY}`
        );

        if (!res.ok) throw new Error("Forecast API failed");
        return await res.json();

    } catch (err) {
        console.error("Forecast error:", err);
        return null;
    }
};

// ---------------- COUNTRY ----------------
export const fetchCountryData = async (countryCode) => {
    try {
        const res = await fetch(
            `${COUNTRY_BASE_URL}/alpha/${countryCode}?fields=name,flags,capital,population,currencies,languages`
        );

        if (!res.ok) throw new Error("Country API failed");
        return await res.json();

    } catch (err) {
        console.error("Country error:", err);
        return null;
    }
};

// ---------------- UNSPLASH ----------------
export const fetchCityImage = async (city) => {
    try {
        const res = await fetch(
            `https://api.unsplash.com/search/photos?query=${city}&client_id=${UNSPLASH_API_KEY}&orientation=landscape&per_page=1`
        );

        if (!res.ok) throw new Error("Image API failed");

        const data = await res.json();
        return data.results?.[0]?.urls?.regular || null;

    } catch (err) {
        console.error("Image error:", err);
        return null;
    }
};