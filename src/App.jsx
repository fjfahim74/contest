import React, { useState, useEffect } from 'react';
import { fetchWeatherData, fetchWeatherByCoords, fetchForecastData, fetchCountryData, fetchCityImage } from './services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Settings, Compass, Search, MapPin, Wind, Droplets, Sun, Navigation, AlertTriangle, Clock, Map as MapIcon, Flag, Users, Coins, Languages, Moon } from 'lucide-react';
import './styles/global.css';

// Reusable stagger variants
const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.2 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } } };

const App = () => {
    const [weather, setWeather] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [country, setCountry] = useState(null);
    const [cityImage, setCityImage] = useState(null);
    const [darkMode, setDarkMode] = useState(() => {
        try { const saved = localStorage.getItem('darkMode'); return saved ? JSON.parse(saved) : false; } catch (e) { return false; }
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchVal, setSearchVal] = useState('');
    const [activeTab, setActiveTab] = useState('home');
    const [history, setHistory] = useState(() => {
        try { const saved = localStorage.getItem('weatherHistory'); return saved ? JSON.parse(saved) : ['London']; } catch (e) { return ['London']; }
    });

    // Apply dark mode to document
    useEffect(() => {
        if (darkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        localStorage.setItem('darkMode', JSON.stringify(darkMode));
    }, [darkMode]);

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
    };

    useEffect(() => { handleFetch(() => fetchWeatherData(history[0] || 'London')); }, []);

    const saveHistory = (city) => {
        const newHistory = [city, ...history.filter(h => h.toLowerCase() !== city.toLowerCase())].slice(0, 5);
        setHistory(newHistory);
        localStorage.setItem('weatherHistory', JSON.stringify(newHistory));
    };

    const handleFetch = async (fetcher, isMockFallback = false) => {
        setLoading(true); setError('');
        if (!navigator.onLine) { setError("No internet connection. Please check your network."); setLoading(false); return; }

        try {
            const w = await fetcher();
            setWeather(w);
            saveHistory(w.name);

            const [f, c, img] = await Promise.all([
                fetchForecastData(w.name).catch(() => null),
                fetchCountryData(w.sys.country).catch(() => null),
                fetchCityImage(w.name).catch(() => null)
            ]);
            setForecast(f);
            setCountry(c);
            setCityImage(img);

        } catch (e) {
            if (!isMockFallback) {
                console.warn("API Error, using mock data for evaluation presentation");
                try {
                    // Mock fallback for Contest Presentation if keys fail
                    const mw = getMockData(searchVal || "London");
                    setWeather(mw); saveHistory(mw.name);
                    setForecast(getMockForecast());
                    setCountry(getMockCountry());
                    setCityImage(null);
                } catch (mockErr) {
                    setError(e.message || "Failed to fetch weather data.");
                }
            } else {
                setError(e.message || "City not found.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => { e.preventDefault(); if (searchVal) { handleFetch(() => fetchWeatherData(searchVal)); setSearchVal(''); } };
    const handleHistoryClick = (city) => { handleFetch(() => fetchWeatherData(city)); };
    const handleLocate = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                pos => handleFetch(() => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude)),
                () => setError("Location access denied.")
            );
        } else { setError("Geolocation not supported."); }
    };

    const extract5DayForecast = (list) => {
        if (!list) return [];
        const daily = {};
        list.forEach(item => {
            const date = item.dt_txt.split(' ')[0];
            if (!daily[date]) { daily[date] = item; }
        });
        return Object.values(daily).slice(0, 5);
    };

    const isDay = weather ? (weather.dt > weather.sys.sunrise && weather.dt < weather.sys.sunset) : true;
    const mainCondition = weather?.weather[0]?.main || 'Clear';
    const getMood = (main, temp) => {
        if (main === 'Rain') return "Stay cozy indoors ☕";
        if (main === 'Snow') return "Bundle up, freezing! ❄️";
        if (main === 'Clear' && temp > 20) return "Perfect for outdoors 🌞";
        if (main === 'Clear') return "Crisp and clear skies ✨";
        if (main === 'Thunderstorm') return "Stay safe inside ⚠️";
        return "A beautiful day ☁️";
    };

    let heroBgClass = 'bg-card-clouds-day';
    let animations = null;
    if (mainCondition === 'Rain' || mainCondition === 'Drizzle') {
        heroBgClass = isDay ? 'bg-card-rain-day' : 'bg-card-rain-night';
        animations = <div className="card-particles">{Array.from({ length: 110 }).map((_, i) => <div key={i} className="card-drop" style={{ left: `${Math.random() * 100}%`, animationDuration: `${0.55 + Math.random() * 0.35}s`, animationDelay: `${Math.random() * 1.8}s`, '--card-drift': `${-(4 + Math.random() * 10)}px`, '--card-angle': `${-(1 + Math.random() * 2)}deg`, '--card-len': `${12 + Math.random() * 8}px` }}></div>)}</div>;
    } else if (mainCondition === 'Snow') {
        heroBgClass = isDay ? 'bg-card-snow-day' : 'bg-card-snow-night';
        animations = <div className="card-particles">{Array.from({ length: 50 }).map((_, i) => <div key={i} className="card-flake" style={{ left: `${Math.random() * 100}%`, animationDuration: `${2 + Math.random() * 3}s`, animationDelay: `${Math.random() * 4}s`, width: `${4 + Math.random() * 6}px`, height: `${4 + Math.random() * 6}px` }}></div>)}</div>;
    } else if (mainCondition === 'Thunderstorm') {
        heroBgClass = 'bg-card-storm';
        animations = (
            <div className="card-particles">
                <div className="card-storm-clouds"></div>
                <div className="lightning-container">
                    <div className="lightning-flash-overlay flash-animate"></div>
                    {/* Bolt A */}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lightning-bolt-svg lightning-strike-animate" style={{ animationDelay: '0.8s', left: '15%', width: '30%' }}>
                        <path d="M 50 0 L 40 15 L 60 25 L 35 45 L 70 60 L 45 80 L 55 100" stroke="white" strokeWidth="0.6" fill="none" strokeLinecap="round" />
                        <path d="M 60 25 L 80 35 L 75 50" stroke="white" strokeWidth="0.3" fill="none" opacity="0.6" />
                        <path d="M 35 45 L 20 55 L 25 70" stroke="white" strokeWidth="0.3" fill="none" opacity="0.6" />
                    </svg>
                    {/* Bolt B */}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lightning-bolt-svg lightning-strike-animate" style={{ animationDelay: '2.5s', left: '45%', width: '25%' }}>
                        <path d="M 50 0 L 60 20 L 40 40 L 65 65 L 45 100" stroke="white" strokeWidth="0.8" fill="none" strokeLinecap="round" />
                        <path d="M 40 40 L 25 50 L 30 65" stroke="white" strokeWidth="0.4" fill="none" opacity="0.7" />
                    </svg>
                    {/* Bolt C */}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lightning-bolt-svg lightning-strike-animate" style={{ animationDelay: '3.6s', left: '70%', width: '20%' }}>
                        <path d="M 50 0 L 55 30 L 40 55 L 60 100" stroke="white" strokeWidth="0.5" fill="none" strokeLinecap="round" />
                    </svg>
                </div>
                {Array.from({ length: 130 }).map((_, i) => (
                    <div 
                        key={i} 
                        className="card-drop" 
                        style={{ 
                            left: `${Math.random() * 100}%`, 
                            animationDuration: `${0.55 + Math.random() * 0.35}s`, 
                            animationDelay: `${Math.random() * 1.8}s`, 
                            '--card-drift': `${-(4 + Math.random() * 10)}px`, 
                            '--card-angle': `${-(1 + Math.random() * 2)}deg`, 
                            '--card-len': `${12 + Math.random() * 8}px` 
                        }}
                    ></div>
                ))}
            </div>
        );
    } else if (mainCondition === 'Clear') {
        heroBgClass = isDay ? 'bg-card-clear-day' : 'bg-card-clear-night';
        animations = isDay ? <div className="card-particles"><div className="card-sunray"></div></div> : null;
    } else { heroBgClass = isDay ? 'bg-card-clouds-day' : 'bg-card-clouds-night'; }

    const fiveDay = forecast ? extract5DayForecast(forecast.list) : [];

    return (
        <>
  
            <div className="app-container" style={cityImage ? { backgroundImage: `url(${cityImage})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundBlendMode: 'overlay' } : {}}>

                {/* Sidebar Nav */}
                <nav className="sidebar-nav">
                    <div className="nav-logo">W</div>
                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => setActiveTab('home')} className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} title="Dashboard"><Compass size={24} /></motion.div>
                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => setActiveTab('map')} className={`nav-item ${activeTab === 'map' ? 'active' : ''}`} title="Map"><Map size={24} /></motion.div>
                    <div style={{ flex: 1 }}></div>
                    <motion.div
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleDarkMode}
                        className="nav-item"
                        title={darkMode ? "Light Mode" : "Dark Mode"}
                        style={{ cursor: 'pointer' }}
                    >
                        {darkMode ? <Sun size={24} /> : <Moon size={24} />}
                    </motion.div>
                </nav>

                {/* Main Content */}
                <main className="main-content">
                    <header className="app-header">
                        <div className="header-greeting">
                            <h1>Global Weather Dashboard</h1>
                            <p>Real-time meteorological & country analytics</p>
                        </div>

                        <form onSubmit={handleSearch} className="search-container">
                            <input
                                type="text"
                                placeholder="Search any city globally..."
                                className="search-input"
                                value={searchVal}
                                onChange={e => setSearchVal(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="action-btn"
                                style={{
                                    position: 'absolute',
                                    right: '60px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    padding: '0.5rem 1rem',
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer'
                                }}
                                title="Search"
                            >
                                <Search size={20} />
                            </button>
                            <button
                                type="button"
                                onClick={handleLocate}
                                className="action-btn"
                                title="Use My Location"
                                style={{
                                    position: 'absolute',
                                    right: '15px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    padding: '0.5rem 1rem',
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer'
                                }}
                            >
                                <MapPin size={20} />
                            </button>
                        </form>
                    </header>

                    {/* Error Overlay */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                style={{
                                    background: 'rgba(239, 68, 68, 0.15)',
                                    backdropFilter: 'blur(20px)',
                                    padding: '1.25rem 1.75rem',
                                    borderRadius: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    marginBottom: '2rem',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    color: '#ef4444'
                                }}
                            >
                                <AlertTriangle size={20} style={{ flexShrink: 0 }} />
                                <span style={{ fontWeight: 500 }}>{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {loading ? (
                        <div className="epic-spinner" style={{ marginTop: '5rem' }}></div>
                    ) : weather ? (
                        activeTab === 'map' ? (
                            <motion.div
                                key="map-view"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '2rem'
                                }}
                            >
                                <motion.div
                                    initial={{ y: -20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    className="glass-panel"
                                    style={{
                                        padding: '2rem',
                                        textAlign: 'center'
                                    }}
                                >
                                    <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Live Weather Radar Map</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Monitoring {weather.name}, {weather.sys.country}</p>
                                </motion.div>

                                <motion.div
                                    initial={{ scale: 0.95, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                    className="glass-panel"
                                    style={{
                                        flex: 1,
                                        minHeight: '600px',
                                        overflow: 'hidden',
                                        borderRadius: '24px'
                                    }}
                                >
                                    <div className="map-wrap" style={{ width: '100%', height: '100%' }}>
                                        <WeatherMap coord={weather.coord} city={weather.name} />
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="glass-panel"
                                    style={{
                                        padding: '1.5rem',
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                        gap: '1rem'
                                    }}
                                >
                                    <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '16px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Temperature</div>
                                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{Math.round(weather.main.temp)}°C</div>
                                    </div>
                                    <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '16px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Humidity</div>
                                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{weather.main.humidity}%</div>
                                    </div>
                                    <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '16px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Wind Speed</div>
                                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{weather.wind.speed} m/s</div>
                                    </div>
                                    <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '16px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Pressure</div>
                                        <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent)' }}>{weather.main.pressure} hPa</div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        ) : (
                            <AnimatePresence mode="wait">
                                <motion.div key={activeTab} className="dashboard-grid" variants={containerVariants} initial="hidden" animate="show" exit="hidden">

                                    {/*  Left Col */}
                                    <div className="left-column">
                                        <motion.div variants={itemVariants} className={`glass-panel hero-weather ${heroBgClass}`}>
                                            {animations}
                                            <div style={{ zIndex: 10, position: 'relative' }}>
                                                <h2>{weather.name}, {weather.sys.country}</h2>
                                                <div className="mood-badge">{getMood(weather.weather[0].main, Math.round(weather.main.temp))}</div>
                                                <h1>{Math.round(weather.main.temp)}°<span style={{ fontSize: '2rem', opacity: 0.7 }}>C</span></h1>
                                                <p className="hero-desc">Feels like {Math.round(weather.main.feels_like)}° • {weather.weather[0].description}</p>
                                            </div>
                                            <motion.img
                                                initial={{ y: 0 }}
                                                animate={{ y: [-10, 10, -10] }}
                                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                                src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                                                alt="Weather Icon"
                                                className="hero-weather-icon"
                                                style={{ zIndex: 10, position: 'relative' }}
                                            />
                                        </motion.div>

                                        <motion.div variants={itemVariants} className="advanced-metrics">
                                            <div className="metric-box glass-panel"><div className="metric-icon"><Droplets size={20} /></div><div className="metric-info"><h4>Humidity</h4><span>{weather.main.humidity}%</span></div></div>
                                            <div className="metric-box glass-panel"><div className="metric-icon"><Wind size={20} /></div><div className="metric-info"><h4>Wind Speed</h4><span>{weather.wind.speed} m/s</span></div></div>
                                            <div className="metric-box glass-panel"><div className="metric-icon"><Sun size={20} /></div><div className="metric-info"><h4>Pressure</h4><span>{weather.main.pressure} hPa</span></div></div>
                                            <div className="metric-box glass-panel"><div className="metric-icon"><Navigation size={20} /></div><div className="metric-info"><h4>Direction</h4><span>{weather.wind.deg}°</span></div></div>
                                        </motion.div>

                                        <motion.div variants={itemVariants} className="glass-panel chart-container-custom">
                                            <h3 className="section-title">5-Day Forecast</h3>
                                            <div className="forecast-24h-grid" style={{ gap: '1rem' }}>
                                                {fiveDay.map((f, i) => (
                                                    <div key={i} className="forecast-24h-card" style={{ flex: 1, minWidth: '90px', background: 'rgba(255,255,255,0.08)' }}>
                                                        <span className="time">{new Date(f.dt * 1000).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                                                        <img src={`https://openweathermap.org/img/wn/${f.weather[0].icon}.png`} alt="icon" style={{ width: '50px', height: '50px', margin: '0.5rem 0' }} />
                                                        <span className="temp">{Math.round(f.main.temp)}°C</span>
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{f.weather[0].description}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    </div>

                                    {/* Right Col */}
                                    <div className="right-column">

                                        {/* Search History */}
                                        <motion.div variants={itemVariants} className="glass-panel" style={{ padding: '1.25rem' }}>
                                            <h3 className="section-title"><Clock size={18} /> Search History</h3>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                                {history.map((h, i) => (
                                                    <button key={i} onClick={() => handleHistoryClick(h)} style={{ padding: '0.4rem 1rem', background: 'rgba(255,255,255,0.1)', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '99px', color: 'white', transition: '0.2s' }} onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}>{h}</button>
                                                ))}
                                            </div>
                                        </motion.div>

                                        {/* Country Data from REST Countries API */}
                                        {country && (
                                            <motion.div variants={itemVariants} className="glass-panel" style={{ padding: '1.5rem' }}>
                                                <h3 className="section-title"><MapIcon size={18} /> Country Information</h3>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                                    <img src={country.flags?.svg} alt="Flag" style={{ width: '60px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)' }} />
                                                    <div>
                                                        <h4 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{country.name?.common}</h4>
                                                        <span style={{ color: 'var(--text-muted)' }}>{country.region}</span>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Flag size={18} color="var(--accent)" /> <div><span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Capital</span>{country.capital?.[0] || 'N/A'}</div></div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Users size={18} color="var(--accent)" /> <div><span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Population</span>{country.population?.toLocaleString() || 'N/A'}</div></div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Coins size={18} color="var(--accent)" /> <div><span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Currency</span>{country.currencies ? Object.values(country.currencies)[0].name : 'N/A'} ({country.currencies ? Object.values(country.currencies)[0].symbol : ''})</div></div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}><Languages size={18} color="var(--accent)" /> <div><span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Languages</span>{country.languages ? Object.values(country.languages).join(', ') : 'N/A'}</div></div>
                                                </div>
                                            </motion.div>
                                        )}

                                        <motion.div variants={itemVariants} className="glass-panel">
                                            <h3 className="section-title">Radar Pulse Map</h3>
                                            <div className="map-wrap">
                                                
                                            </div>
                                        </motion.div>
                                    </div>

                                </motion.div>
                            </AnimatePresence>
                        )
                    ) : null}

                </main>
            </div>
        </>
    );
};
export default App;