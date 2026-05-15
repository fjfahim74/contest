import React from 'react';

const WeatherBackground = ({ weatherMain, isDay }) => {
  // weatherMain: Clear, Clouds, Rain, Snow, Thunderstorm, etc.

  const renderRainLayer = (count, options = {}) => {
    const {
      minDuration = 0.55,
      maxDuration = 1.05,
      minLen = 12,
      maxLen = 24,
      minAlpha = 0.35,
      maxAlpha = 0.9,
      minDrift = 42,
      maxDrift = 130,
      maxBlur = 1.2
    } = options;

    return Array.from({ length: count }).map((_, i) => {
      const duration = minDuration + Math.random() * (maxDuration - minDuration);
      const length = minLen + Math.random() * (maxLen - minLen);
      const alpha = minAlpha + Math.random() * (maxAlpha - minAlpha);
      const drift = minDrift + Math.random() * (maxDrift - minDrift);
      const blur = Math.random() * maxBlur;

      return (
        <div
          key={i}
          className="drop"
          style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2.5}s`,
            animationDuration: `${duration.toFixed(2)}s`,
            '--len': `${length.toFixed(1)}px`,
            '--alpha': alpha.toFixed(3),
            '--drift': `${drift.toFixed(1)}px`,
            '--blur': `${blur.toFixed(2)}px`
          }}
        ></div>
      );
    });
  };

  let bgClass = 'bg-clear-day';
  let elements = null;

  if (weatherMain === 'Rain' || weatherMain === 'Drizzle') {
    bgClass = isDay ? 'bg-rain-day' : 'bg-rain-night';
    elements = (
      <div className="storm-scene rain-scene">
        <div className="storm-clouds rain-clouds"></div>
        <div className="rain-container">
          <div className="rain-layer rain-layer-back">
            {renderRainLayer(120, {
              minDuration: 0.95,
              maxDuration: 1.4,
              minLen: 12,
              maxLen: 24,
              minAlpha: 0.18,
              maxAlpha: 0.5,
              minDrift: -20,
              maxDrift: -6,
              maxBlur: 1.1
            })}
          </div>
          <div className="rain-layer rain-layer-front">
            {renderRainLayer(80, {
              minDuration: 0.72,
              maxDuration: 1.05,
              minLen: 16,
              maxLen: 32,
              minAlpha: 0.38,
              maxAlpha: 0.92,
              minDrift: -18,
              maxDrift: -4,
              maxBlur: 0.45
            })}
          </div>
          <div className="rain-haze"></div>
        </div>
        <div className="storm-bolts rain-bolts">
          <div className="storm-bolt bolt-left"></div>
          <div className="storm-bolt bolt-center"></div>
        </div>
        <div className="lightning-flash"></div>
        <div className="thunder-glow"></div>
      </div>
    );
  } else if (weatherMain === 'Snow') {
    bgClass = isDay ? 'bg-snow-day' : 'bg-snow-night';
    elements = (
      <div className="snow-container">
        {Array.from({ length: 150 }).map((_, i) => (
          <div
            key={i}
            className="flake"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
              opacity: Math.random()
            }}
          ></div>
        ))}
      </div>
    );
  } else if (weatherMain === 'Clear') {
    bgClass = isDay ? 'bg-clear-day' : 'bg-clear-night';
    if (!isDay) elements = <div className="stars-container"></div>;
  } else if (weatherMain === 'Thunderstorm') {
    bgClass = 'bg-storm';
    elements = (
      <div className="storm-scene">
        <div className="storm-clouds"></div>
        <div className="lightning-container">
          <div className="lightning-flash-overlay flash-animate"></div>
          {/* Epic Background Bolts */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lightning-bolt-svg lightning-strike-animate" style={{ animationDelay: '1.2s', left: '20%', width: '40%' }}>
              <path d="M 50 0 L 45 20 L 55 40 L 35 60 L 50 80 L 40 100" stroke="white" strokeWidth="0.4" fill="none" />
              <path d="M 55 40 L 70 50 L 65 70" stroke="white" strokeWidth="0.2" fill="none" opacity="0.5" />
          </svg>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="lightning-bolt-svg lightning-strike-animate" style={{ animationDelay: '3.8s', left: '60%', width: '35%' }}>
              <path d="M 50 0 L 60 30 L 40 60 L 55 100" stroke="white" strokeWidth="0.5" fill="none" />
              <path d="M 60 30 L 80 40 L 75 60" stroke="white" strokeWidth="0.2" fill="none" opacity="0.5" />
          </svg>
        </div>
        <div className="rain-container">
          <div className="rain-layer rain-layer-back">
            {renderRainLayer(140, {
              minDuration: 0.95,
              maxDuration: 1.4,
              minLen: 12,
              maxLen: 24,
              minAlpha: 0.18,
              maxAlpha: 0.5,
              minDrift: -20,
              maxDrift: -6,
              maxBlur: 1.1
            })}
          </div>
          <div className="rain-layer rain-layer-front">
            {renderRainLayer(100, {
              minDuration: 0.72,
              maxDuration: 1.05,
              minLen: 16,
              maxLen: 32,
              minAlpha: 0.38,
              maxAlpha: 0.92,
              minDrift: -18,
              maxDrift: -4,
              maxBlur: 0.45
            })}
          </div>
        </div>
        <div className="lightning-flash"></div>
        <div className="thunder-glow"></div>
      </div>
    );
  } else {
    // Default / Clouds
    bgClass = isDay ? 'bg-cloudy-day' : 'bg-cloudy-night';
    elements = <div className="clouds-container"></div>;
  }

  return (
    <div className={`dynamic-bg ${bgClass}`}>
      {elements}
    </div>
  );
};

export default WeatherBackground;