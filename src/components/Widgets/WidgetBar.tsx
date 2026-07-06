import React from "react";
import { WeatherWidget } from "./WeatherWidget";
import { CalendarWidget } from "./CalendarWidget";
import { MusicWidget } from "./MusicWidget";
import { BatteryWidget } from "./BatteryWidget";
import { NetworkWidget } from "./NetworkWidget";

export const WidgetBar: React.FC = () => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 px-5 py-2.5 rounded-2xl bg-[rgba(255,255,255,0.01)] border border-[rgba(255,255,255,0.03)] backdrop-blur-sm">
      <WeatherWidget />
      <CalendarWidget />
      <MusicWidget />
      <BatteryWidget />
      <NetworkWidget />
    </div>
  );
};
