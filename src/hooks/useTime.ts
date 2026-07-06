import { useState, useEffect } from "react";

export interface TimeState {
  hours: string;      // "11", "04"
  minutes: string;    // "47", "05"
  seconds: string;    // "12"
  period: string;     // "AM", "PM"
  day: string;        // "Monday"
  date: string;       // "6"
  month: string;      // "July"
  year: string;       // "2026"
  greeting: string;   // "Good Evening"
}

export const useTime = (is24Hour: boolean = false): TimeState => {
  const [timeState, setTimeState] = useState<TimeState>(() => getTimeState(is24Hour));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeState(getTimeState(is24Hour));
    }, 1000);

    return () => clearInterval(timer);
  }, [is24Hour]);

  return timeState;
};

function getTimeState(is24Hour: boolean): TimeState {
  const now = new Date();

  // Hours
  let rawHours = now.getHours();
  const rawMinutes = now.getMinutes();
  const rawSeconds = now.getSeconds();

  const period = rawHours >= 12 ? "PM" : "AM";

  let displayHours = rawHours;
  if (!is24Hour) {
    displayHours = rawHours % 12;
    if (displayHours === 0) displayHours = 12;
  }

  const hours = displayHours.toString().padStart(2, "0");
  const minutes = rawMinutes.toString().padStart(2, "0");
  const seconds = rawSeconds.toString().padStart(2, "0");

  // Date strings
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monthsOfYear = [
    "January", "February", "March", "April", "May", "June", 
    "July", "August", "September", "October", "November", "December"
  ];

  const day = daysOfWeek[now.getDay()];
  const date = now.getDate().toString();
  const month = monthsOfYear[now.getMonth()];
  const year = now.getFullYear().toString();

  // Greeting
  let greeting = "Hello";
  if (rawHours >= 5 && rawHours < 12) {
    greeting = "Good Morning";
  } else if (rawHours >= 12 && rawHours < 17) {
    greeting = "Good Afternoon";
  } else if (rawHours >= 17 && rawHours < 21) {
    greeting = "Good Evening";
  } else {
    greeting = "Good Night";
  }

  return {
    hours,
    minutes,
    seconds,
    period,
    day,
    date,
    month,
    year,
    greeting
  };
}
