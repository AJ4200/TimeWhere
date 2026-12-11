import { useMemo, useState } from "react";
import WeatherIcon from "@/components/WeatherIcon";
import type { WeatherForecast as Forecast, WeatherUnit } from "@/lib/weather";
import {
  findWeatherPointAt,
  formatTemperature,
  formatWind,
  hourlyFrom,
  weatherDescription,
} from "@/lib/weather";

function localDateLabel(timestamp: number, timeZone: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    ...options,
  }).format(new Date(timestamp));
}

export default function WeatherForecast({
  forecast,
  viewedAt,
  unit,
  onUnitChange,
  loading,
  error,
}: {
  forecast?: Forecast;
  viewedAt: number;
  unit: WeatherUnit;
  onUnitChange: (unit: WeatherUnit) => void;
  loading: boolean;
  error?: string;
}) {
  const [detailView, setDetailView] = useState<"hourly" | "daily">("hourly");
  const point = forecast
    ? findWeatherPointAt(forecast.hourly, viewedAt) ?? forecast.current
    : undefined;
  const hours = useMemo(
    () => (forecast ? hourlyFrom(forecast.hourly, viewedAt) : []),
    [forecast, viewedAt],
  );
  const viewedHour = forecast
    ? Number(
        localDateLabel(viewedAt, forecast.timezone, {
          hour: "numeric",
          hourCycle: "h23",
        }),
      )
    : 12;
  const viewedIsDay = viewedHour >= 7 && viewedHour < 19;

  return (
    <section className="weather-section" id="weather">
      <div className="weather-heading">
        <div>
          <p className="section-kicker">Weather across the moment</p>
          <h2>Time has a forecast.</h2>
        </div>
        <div className="weather-heading-actions">
          <span>
            {loading
              ? "Refreshing the model…"
              : error && forecast
                ? "Cached forecast · update unavailable"
                : "Live model · refreshes every 15 minutes"}
          </span>
          <div className="unit-switch" aria-label="Temperature unit">
            <button
              type="button"
              aria-pressed={unit === "celsius"}
              onClick={() => onUnitChange("celsius")}
            >
              °C
            </button>
            <button
              type="button"
              aria-pressed={unit === "fahrenheit"}
              onClick={() => onUnitChange("fahrenheit")}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      {loading && !forecast ? (
        <div className="weather-loading" role="status">
          <WeatherIcon kind="partly-cloudy" />
          <span>Reading the sky above this place…</span>
        </div>
      ) : error && !forecast ? (
        <div className="weather-error" role="status">
          <WeatherIcon kind="unknown" />
          <strong>The forecast is off the map for this place.</strong>
          <span>{error}</span>
        </div>
      ) : forecast && point ? (
        <>
          <div className="weather-current">
            <div className="weather-current-main">
              <WeatherIcon kind={point.kind} isDay={viewedIsDay} />
              <div className="weather-temperature">
                <span>{formatTemperature(point.temperature, unit)}</span>
                <small>{weatherDescription(point.weatherCode)}</small>
              </div>
              <div className="weather-current-copy">
                <strong>{forecast.place.city}</strong>
                <span>
                  Feels like{" "}
                  {formatTemperature(point.apparentTemperature, unit)} ·{" "}
                  {localDateLabel(viewedAt, forecast.timezone, {
                    weekday: "long",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
            <div className="weather-current-metrics">
              <div>
                <span>Rain chance</span>
                <strong>{Math.round(point.precipitationProbability)}%</strong>
              </div>
              <div>
                <span>Humidity</span>
                <strong>{Math.round(point.humidity)}%</strong>
              </div>
              <div>
                <span>Wind</span>
                <strong>{formatWind(point.windSpeed, unit)}</strong>
              </div>
              <div>
                <span>Gusts</span>
                <strong>{formatWind(point.windGusts, unit)}</strong>
              </div>
              <div>
                <span>Cloud cover</span>
                <strong>{Math.round(point.cloudCover)}%</strong>
              </div>
              <div>
                <span>Precipitation</span>
                <strong>{point.precipitation.toFixed(1)} mm</strong>
              </div>
            </div>
          </div>

          <div className="forecast-panel">
            <div className="forecast-tabs" role="tablist" aria-label="Forecast range">
              <button
                type="button"
                role="tab"
                aria-selected={detailView === "hourly"}
                onClick={() => setDetailView("hourly")}
              >
                Next 24 hours
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailView === "daily"}
                onClick={() => setDetailView("daily")}
              >
                Seven-day outlook
              </button>
            </div>

            {detailView === "hourly" ? (
              <div className="hourly-forecast">
                {hours.map((hour, index) => {
                  const isDay =
                    Number(
                      localDateLabel(hour.timestamp, forecast.timezone, {
                        hour: "numeric",
                        hourCycle: "h23",
                      }),
                    ) >= 7 &&
                    Number(
                      localDateLabel(hour.timestamp, forecast.timezone, {
                        hour: "numeric",
                        hourCycle: "h23",
                      }),
                    ) < 19;
                  return (
                    <div className={index === 0 ? "active" : ""} key={hour.time}>
                      <span>
                        {index === 0
                          ? "Now"
                          : localDateLabel(hour.timestamp, forecast.timezone, {
                              hour: "numeric",
                              hour12: true,
                            })}
                      </span>
                      <WeatherIcon kind={hour.kind} isDay={isDay} />
                      <strong>{formatTemperature(hour.temperature, unit)}</strong>
                      <small>{Math.round(hour.precipitationProbability)}%</small>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="daily-forecast">
                {forecast.daily.map((day, index) => (
                  <div key={day.date}>
                    <span>
                      {index === 0
                        ? "Today"
                        : localDateLabel(day.date, forecast.timezone, {
                            weekday: "short",
                          })}
                    </span>
                    <WeatherIcon kind={day.kind} />
                    <small>{weatherDescription(day.weatherCode)}</small>
                    <div className="daily-range">
                      <strong>{formatTemperature(day.high, unit)}</strong>
                      <span>{formatTemperature(day.low, unit)}</span>
                    </div>
                    <div className="daily-details">
                      <span>{Math.round(day.precipitationProbability)}% rain</span>
                      <span>UV {Math.round(day.uvIndex)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="weather-attribution">
            Forecast data by{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo
            </a>{" "}
            · Model conditions refresh automatically and can differ from local
            observations.
          </p>
        </>
      ) : null}
    </section>
  );
}
