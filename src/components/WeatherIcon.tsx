import type { WeatherKind } from "@/lib/weather";

export default function WeatherIcon({
  kind,
  isDay = true,
  className = "",
}: {
  kind: WeatherKind;
  isDay?: boolean;
  className?: string;
}) {
  const cloud = (
    <path d="M7.1 17.5h10.2a4 4 0 0 0 .2-8 6 6 0 0 0-11.3 1.8 3.1 3.1 0 0 0 .9 6.2Z" />
  );

  return (
    <svg
      className={`weather-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {(kind === "clear" || kind === "partly-cloudy") &&
        (isDay ? (
          <g className="weather-sun">
            <circle cx="9" cy="8.5" r="3.2" />
            <path d="M9 2.2v1.5M9 13.3v1.5M2.7 8.5h1.5M13.8 8.5h1.5M4.5 4l1.1 1.1M12.4 11.9l1.1 1.1M13.5 4l-1.1 1.1M5.6 11.9 4.5 13" />
          </g>
        ) : (
          <path
            className="weather-moon"
            d="M12.8 3.6a5.6 5.6 0 1 0 5.6 8.9 5.9 5.9 0 0 1-5.6-8.9Z"
          />
        ))}
      {(kind === "partly-cloudy" ||
        kind === "cloudy" ||
        kind === "drizzle" ||
        kind === "rain" ||
        kind === "snow" ||
        kind === "storm" ||
        kind === "unknown") && cloud}
      {kind === "fog" && (
        <g className="weather-fog">
          <path d="M6 8h12M4.5 12h15M6.5 16h11" />
        </g>
      )}
      {(kind === "drizzle" || kind === "rain") && (
        <g className="weather-rain">
          <path d="m7.5 19.5-1 2M12 19.5l-1 2M16.5 19.5l-1 2" />
        </g>
      )}
      {kind === "snow" && (
        <g className="weather-snow">
          <path d="M7.5 19v3M6.2 20h2.6M12 19v3M10.7 20h2.6M16.5 19v3M15.2 20h2.6" />
        </g>
      )}
      {kind === "storm" && (
        <path className="weather-bolt" d="m12.8 15.5-2.1 4h2l-.7 3 3.4-5h-2.1l.8-2Z" />
      )}
    </svg>
  );
}
