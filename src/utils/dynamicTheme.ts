import { ThemeName } from "../themes";
import { getSetting } from "./db";

export interface SystemContext {
  hours: number;
  batteryLevel: number;
  isCharging: boolean;
  weatherCondition: string;
}

export const getDynamicTheme = async (context?: Partial<SystemContext>): Promise<ThemeName> => {
  const now = new Date();
  const currentHour = context?.hours ?? now.getHours();
  
  // 1. Check Battery status first (Low Battery -> OLED Night to save power)
  const batteryLevel = context?.batteryLevel ?? 1.0;
  const isCharging = context?.isCharging ?? true;
  if (batteryLevel < 0.20 && !isCharging) {
    return "oled";
  }

  // 2. Check Weather status (Rainy weather -> Rainy Window)
  const savedWeather = await getSetting("weather_condition", "clear");
  const weather = (context?.weatherCondition ?? savedWeather).toLowerCase();
  if (weather.includes("rain") || weather.includes("drizzle") || weather.includes("storm") || weather.includes("shower")) {
    return "rainy";
  }

  // 3. Time of Day Transitions
  if (currentHour >= 5 && currentHour < 11) {
    return "sunrise";
  } else if (currentHour >= 11 && currentHour < 17) {
    return "workspace";
  } else if (currentHour >= 17 && currentHour < 20) {
    return "sunset";
  } else {
    return "oled";
  }
};
