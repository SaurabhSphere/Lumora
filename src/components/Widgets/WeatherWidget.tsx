import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface WeatherData {
  temp: number;
  condition: string;
}

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await invoke<string>("get_weather_forecast", { lat: 28.61, lon: 77.20 });
        setWeather(JSON.parse(res));
      } catch (e) {
        console.warn("Failed to load weather forecast", e);
      }
    };
    fetchWeather();
    
    // Refresh every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (!weather) return null;

  const getIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "sunny":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-amber-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m0 13.5V21M5.062 5.062l1.591 1.591m10.694 10.694l1.591 1.591M3 12h2.25m13.5 0H21M5.062 18.938l1.591-1.591m10.694-10.694l1.591-1.591M12 6.75a5.25 5.25 0 100 10.5 5.25 5.25 0 000-10.5z" />
          </svg>
        );
      case "rainy":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-blue-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
            <path d="M12 18.5v3M9 19.5v2M15 19.5v2" strokeLinecap="round" />
          </svg>
        );
      case "cloudy":
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-neutral-400">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-blue-300">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-6.364-.386l1.591-1.591M3 12h2.25m.386-6.364l1.591 1.591M12 7.5a4.5 4.5 0 00-4.5 4.5m9 0a4.5 4.5 0 00-4.5-4.5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" />
          </svg>
        );
    }
  };

  return (
    <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.05)] shadow-sm">
      {getIcon(weather.condition)}
      <div className="flex flex-col text-left">
        <span className="text-xs font-semibold text-[var(--text-primary)]">{weather.temp}°C</span>
        <span className="text-[9px] text-[var(--text-secondary)] uppercase tracking-wider">{weather.condition}</span>
      </div>
    </div>
  );
};
