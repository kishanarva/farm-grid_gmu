import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';

const CITIES = [
  {
    name: 'Mandya, Karnataka',
    temp: 28,
    condition: 'Partly Cloudy',
    rain48h: 82,
    humidity: 77,
    wind: 12.4,
    advisory: 'Heavy rainfall expected in 48 hours. Prioritize paddy combine harvesting immediately.',
    risk: 'High Risk',
  },
  {
    name: 'Jaipur, Rajasthan',
    temp: 24,
    condition: 'Clear',
    rain48h: 0,
    humidity: 34,
    wind: 3.3,
    advisory: 'Clear dry window for the next 72 hours. Optimal conditions for tractor tilling & sowing.',
    risk: 'Low Risk',
  },
  {
    name: 'Bengaluru, Karnataka',
    temp: 26,
    condition: 'Light Showers',
    rain48h: 64,
    humidity: 71,
    wind: 14.0,
    advisory: 'Scattered evening showers predicted. Schedule field work between 6:00 AM and 1:00 PM.',
    risk: 'Moderate Risk',
  },
];

export const WeatherAnalysisPage: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState(0);
  const city = CITIES[selectedCity];

  return (
    <DashboardLayout
      title="Weather Analysis"
      headerRight={
        <select
          aria-label="Select region"
          value={selectedCity}
          onChange={(e) => setSelectedCity(Number(e.target.value))}
          className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-4 py-2 font-label text-label-md"
        >
          {CITIES.map((c, idx) => (
            <option key={c.name} value={idx}>
              {c.name}
            </option>
          ))}
        </select>
      }
    >
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Temperature</div>
          <div className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {city.temp}°C
          </div>
          <div className="text-body-md text-light-on-surface-variant">{city.condition}</div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">48h Rain Probability</div>
          <div className="font-headline text-headline-lg text-light-error tabular-nums mt-1">
            {city.rain48h}%
          </div>
          <div className="text-body-md text-light-on-surface-variant">{city.risk}</div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Humidity</div>
          <div className="font-headline text-headline-lg text-light-primary tabular-nums mt-1">
            {city.humidity}%
          </div>
          <div className="text-body-md text-light-on-surface-variant">Relative moisture</div>
        </div>
        <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-5">
          <div className="text-label-sm text-light-on-surface-variant">Wind Speed</div>
          <div className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {city.wind} km/h
          </div>
          <div className="text-body-md text-light-on-surface-variant">Surface breeze</div>
        </div>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-3xl">
          <span className="w-11 h-11 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined icon-filled text-[24px]">
              partly_cloudy_day
            </span>
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              AI Weather Criticality Advisory — {city.name}
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">{city.advisory}</p>
          </div>
        </div>
        <Link
          to="/request-resource"
          className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
        >
          Request Resource Now
        </Link>
      </section>

      <section className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 p-6 flex flex-col gap-4">
        <h2 className="font-title text-title-lg text-light-on-surface">
          5-Day Field Window Forecast
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {[
            { day: 'Today', cond: city.condition, rain: `${city.rain48h}%`, window: 'Open' },
            { day: 'Tomorrow', cond: 'Cloudy', rain: `${Math.min(95, city.rain48h + 10)}%`, window: city.rain48h > 50 ? 'Urgent' : 'Open' },
            { day: 'Day 3', cond: city.rain48h > 50 ? 'Heavy Rain' : 'Clear', rain: `${city.rain48h}%`, window: city.rain48h > 50 ? 'Paused' : 'Open' },
            { day: 'Day 4', cond: 'Partly Cloudy', rain: '25%', window: 'Open' },
            { day: 'Day 5', cond: 'Sunny', rain: '10%', window: 'Optimal' },
          ].map((d) => (
            <div key={d.day} className="p-4 rounded-xl bg-light-surface-container-low flex flex-col gap-1.5">
              <div className="font-title text-title-md text-light-primary">{d.day}</div>
              <div className="text-body-md text-light-on-surface">{d.cond}</div>
              <div className="text-label-sm text-light-on-surface-variant tabular-nums">
                Rain: {d.rain}
              </div>
              <span className="mt-1 w-fit px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm font-label">
                {d.window}
              </span>
            </div>
          ))}
        </div>
      </section>
    </DashboardLayout>
  );
};
