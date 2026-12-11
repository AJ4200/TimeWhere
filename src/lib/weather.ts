import type { Place } from "@/data/places";

export type WeatherUnit = "celsius" | "fahrenheit";
export type WeatherKind =
  | "clear"
  | "partly-cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm"
  | "unknown";

export interface WeatherPoint {
  time: number;
  timestamp: number;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitationProbability: number;
  precipitation: number;
  weatherCode: number;
  kind: WeatherKind;
  cloudCover: number;
  windSpeed: number;
  windGusts: number;
}

export interface WeatherDay {
  date: number;
  weatherCode: number;
  kind: WeatherKind;
  high: number;
  low: number;
  precipitationProbability: number;
  precipitation: number;
  sunrise: number;
  sunset: number;
  uvIndex: number;
  windSpeed: number;
}

export interface WeatherForecast {
  place: Place;
  fetchedAt: number;
  latitude: number;
  longitude: number;
  timezone: string;
  current: WeatherPoint & {
    isDay: boolean;
  };
  hourly: WeatherPoint[];
  daily: WeatherDay[];
}

interface GeocodingResult {
  results?: Array<{
    latitude: number;
    longitude: number;
    timezone: string;
  }>;
}

interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: number;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
  };
  hourly: {
    time: number[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    apparent_temperature: number[];
    precipitation_probability: number[];
    precipitation: number[];
    weather_code: number[];
    cloud_cover: number[];
    wind_speed_10m: number[];
    wind_gusts_10m: number[];
  };
  daily: {
    time: number[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    sunrise: number[];
    sunset: number[];
    uv_index_max: number[];
    wind_speed_10m_max: number[];
  };
}

const CACHE_DURATION = 15 * 60 * 1000;
const weatherCache = new Map<string, Promise<WeatherForecast>>();
const coordinatesCache = new Map<string, Promise<{ latitude: number; longitude: number }>>();

const weatherLabels: Record<number, string> = {
  0: "Clear sky",
  1: "Mostly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Heavy freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Severe storm with hail",
};

export function weatherCodeToKind(code: number): WeatherKind {
  if (code === 0) return "clear";
  if (code <= 2) return "partly-cloudy";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "unknown";
}

export function weatherDescription(code: number) {
  return weatherLabels[code] ?? "Conditions unavailable";
}

export function temperatureFor(value: number, unit: WeatherUnit) {
  return unit === "fahrenheit" ? value * (9 / 5) + 32 : value;
}

export function formatTemperature(value: number, unit: WeatherUnit) {
  return `${Math.round(temperatureFor(value, unit))}°`;
}

export function formatWind(value: number, unit: WeatherUnit) {
  return unit === "fahrenheit"
    ? `${Math.round(value * 0.621371)} mph`
    : `${Math.round(value)} km/h`;
}

async function resolveCoordinates(place: Place) {
  if (place.latitude !== undefined && place.longitude !== undefined) {
    return { latitude: place.latitude, longitude: place.longitude };
  }
  if (place.timeZone === "UTC") {
    throw new Error("UTC has no physical location to forecast.");
  }

  const cached = coordinatesCache.get(place.timeZone);
  if (cached) return cached;

  const request = fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({
      name: place.city,
      count: "1",
      language: "en",
      format: "json",
    })}`,
  )
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Place search failed with ${response.status}.`);
      }
      const data = (await response.json()) as GeocodingResult;
      const result = data.results?.[0];
      if (!result) {
        throw new Error(`No weather location found for ${place.city}.`);
      }
      return {
        latitude: result.latitude,
        longitude: result.longitude,
      };
    })
    .catch((error) => {
      coordinatesCache.delete(place.timeZone);
      throw error;
    });

  coordinatesCache.set(place.timeZone, request);
  return request;
}

export async function fetchWeather(place: Place, signal?: AbortSignal) {
  const current = weatherCache.get(place.timeZone);
  if (current) return current;

  const request = resolveCoordinates(place)
    .then(async ({ latitude, longitude }) => {
      const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        timezone: place.timeZone,
        timeformat: "unixtime",
        forecast_days: "7",
        current:
          "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m",
        hourly:
          "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_gusts_10m",
        daily:
          "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_speed_10m_max",
      });
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`,
        { signal },
      );
      if (!response.ok) {
        throw new Error(`Weather forecast failed with ${response.status}.`);
      }
      const data = (await response.json()) as WeatherResponse;
      const hourly = data.hourly.time.map((time, index): WeatherPoint => {
        const weatherCode = data.hourly.weather_code[index];
        return {
          time,
          timestamp: time * 1000,
          temperature: data.hourly.temperature_2m[index],
          apparentTemperature: data.hourly.apparent_temperature[index],
          humidity: data.hourly.relative_humidity_2m[index],
          precipitationProbability:
            data.hourly.precipitation_probability[index],
          precipitation: data.hourly.precipitation[index],
          weatherCode,
          kind: weatherCodeToKind(weatherCode),
          cloudCover: data.hourly.cloud_cover[index],
          windSpeed: data.hourly.wind_speed_10m[index],
          windGusts: data.hourly.wind_gusts_10m[index],
        };
      });
      const daily = data.daily.time.map((date, index): WeatherDay => {
        const weatherCode = data.daily.weather_code[index];
        return {
          date,
          weatherCode,
          kind: weatherCodeToKind(weatherCode),
          high: data.daily.temperature_2m_max[index],
          low: data.daily.temperature_2m_min[index],
          precipitationProbability:
            data.daily.precipitation_probability_max[index],
          precipitation: data.daily.precipitation_sum[index],
          sunrise: data.daily.sunrise[index],
          sunset: data.daily.sunset[index],
          uvIndex: data.daily.uv_index_max[index],
          windSpeed: data.daily.wind_speed_10m_max[index],
        };
      });
      const weatherCode = data.current.weather_code;
      const result: WeatherForecast = {
        place,
        fetchedAt: Date.now(),
        latitude: data.latitude,
        longitude: data.longitude,
        timezone: data.timezone,
        current: {
          time: data.current.time,
          timestamp: data.current.time * 1000,
          temperature: data.current.temperature_2m,
          apparentTemperature: data.current.apparent_temperature,
          humidity: data.current.relative_humidity_2m,
          precipitationProbability:
            findWeatherPointAt(hourly, Date.now())?.precipitationProbability ?? 0,
          precipitation: data.current.precipitation,
          weatherCode,
          kind: weatherCodeToKind(weatherCode),
          cloudCover: data.current.cloud_cover,
          windSpeed: data.current.wind_speed_10m,
          windGusts: data.current.wind_gusts_10m,
          isDay: Boolean(data.current.is_day),
        },
        hourly,
        daily,
      };
      window.setTimeout(() => weatherCache.delete(place.timeZone), CACHE_DURATION);
      return result;
    })
    .catch((error) => {
      weatherCache.delete(place.timeZone);
      throw error;
    });

  weatherCache.set(place.timeZone, request);
  return request;
}

export function findWeatherPointAt(
  hourly: WeatherPoint[],
  timestamp: number,
) {
  if (hourly.length === 0) return undefined;
  return hourly.reduce((closest, point) =>
    Math.abs(point.timestamp - timestamp) <
    Math.abs(closest.timestamp - timestamp)
      ? point
      : closest,
  );
}

export function hourlyFrom(
  hourly: WeatherPoint[],
  timestamp: number,
  count = 24,
) {
  const closestIndex = hourly.findIndex(
    (point) => point.timestamp >= timestamp - 30 * 60 * 1000,
  );
  return hourly.slice(
    Math.max(0, closestIndex < 0 ? hourly.length - count : closestIndex),
    Math.max(count, closestIndex < 0 ? hourly.length : closestIndex + count),
  );
}

export function weatherIconCode(kind: WeatherKind, isDay = true) {
  if (kind === "clear") return isDay ? "sun" : "moon";
  if (kind === "partly-cloudy") return isDay ? "sun-cloud" : "moon-cloud";
  if (kind === "cloudy") return "cloud";
  if (kind === "fog") return "fog";
  if (kind === "drizzle" || kind === "rain") return "rain";
  if (kind === "snow") return "snow";
  if (kind === "storm") return "storm";
  return "cloud";
}
