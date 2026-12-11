"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  featuredPlaces,
  getPlace,
  placeFromTimeZone,
  type Place,
} from "@/data/places";
import { formatZonedTime, getSupportedTimeZones } from "@/lib/time";
import FeedbackPanel from "@/components/FeedbackPanel";
import SiteFooter from "@/components/SiteFooter";
import LaunchSplash from "@/components/LaunchSplash";
import WeatherForecast from "@/components/WeatherForecast";
import WeatherIcon from "@/components/WeatherIcon";
import {
  fetchWeather,
  findWeatherPointAt,
  formatTemperature,
  formatWind,
  weatherDescription,
  type WeatherForecast as PlaceForecast,
  type WeatherUnit,
} from "@/lib/weather";

type IconName =
  | "arrow"
  | "check"
  | "close"
  | "clock"
  | "download"
  | "minus"
  | "plus"
  | "search"
  | "share"
  | "spark";

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="m7 17 10-10M7 7h10v10" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    download: (
      <>
        <path d="M12 4v11M8 11l4 4 4-4" />
        <path d="M5 19h14" />
      </>
    ),
    minus: <path d="M5 12h14" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    share: (
      <>
        <path d="M12 4v11M8 8l4-4 4 4" />
        <path d="M5 13v6h14v-6" />
      </>
    ),
    spark: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />,
  };

  return (
    <svg
      aria-hidden="true"
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function ClockDigits({
  value,
  period,
  compact = false,
}: {
  value: string;
  period: string;
  compact?: boolean;
}) {
  const [hours, minutes, seconds] = value.split(":");

  return (
    <span className={compact ? "clock-digits compact" : "clock-digits"}>
      <span>{hours}</span>
      <span className="clock-colon">:</span>
      <span>{minutes}</span>
      {compact && period && (
        <span className="compact-period">{period}</span>
      )}
      {!compact && (
        <>
          <span className="clock-seconds">:{seconds}</span>
          {period && <span className="clock-period">{period}</span>}
        </>
      )}
    </span>
  );
}

function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export default function TimeWhereApp() {
  const [now, setNow] = useState<Date | null>(null);
  const [selectedZone, setSelectedZone] = useState(
    "Africa/Johannesburg",
  );
  const [clockZones, setClockZones] = useState<string[]>([
    "America/New_York",
    "Europe/London",
    "Asia/Tokyo",
  ]);
  const [query, setQuery] = useState("");
  const [allPlaces, setAllPlaces] = useState<Place[]>(featuredPlaces);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shiftHours, setShiftHours] = useState(0);
  const [hour12, setHour12] = useState(false);
  const [weatherUnit, setWeatherUnit] = useState<WeatherUnit>("celsius");
  const [weatherByZone, setWeatherByZone] = useState<
    Record<string, PlaceForecast>
  >({});
  const [weatherLoading, setWeatherLoading] = useState<
    Record<string, boolean>
  >({});
  const [weatherErrors, setWeatherErrors] = useState<
    Record<string, string>
  >({});
  const [weatherRevision, setWeatherRevision] = useState(0);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [notice, setNotice] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const searchDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const interval = window.setInterval(update, 1000);
    const detectedZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const requestedZone = new URLSearchParams(window.location.search).get(
      "zone",
    );
    let restoredZone = false;
    try {
      const saved = window.localStorage.getItem("timewhere:preferences");
      if (saved) {
        const preferences = JSON.parse(saved) as {
          selectedZone?: string;
          clockZones?: string[];
          hour12?: boolean;
          weatherUnit?: WeatherUnit;
        };
        if (
          preferences.selectedZone &&
          isValidTimeZone(preferences.selectedZone)
        ) {
          setSelectedZone(preferences.selectedZone);
          restoredZone = true;
        }
        if (
          Array.isArray(preferences.clockZones) &&
          preferences.clockZones.every(
            (zone) =>
              typeof zone === "string" &&
              zone.length > 0 &&
              isValidTimeZone(zone),
          )
        ) {
          setClockZones(preferences.clockZones.slice(0, 6));
        }
        if (typeof preferences.hour12 === "boolean") {
          setHour12(preferences.hour12);
        }
        if (
          preferences.weatherUnit === "celsius" ||
          preferences.weatherUnit === "fahrenheit"
        ) {
          setWeatherUnit(preferences.weatherUnit);
        }
      }
    } catch (error) {
      console.warn("TimeWhere could not restore saved preferences.", error);
    }

    if (requestedZone && isValidTimeZone(requestedZone)) {
      setSelectedZone(requestedZone);
    } else if (requestedZone) {
      console.warn("TimeWhere ignored an invalid shared timezone.", requestedZone);
    } else if (!restoredZone && detectedZone) {
      setSelectedZone(detectedZone);
    }

    const featuredByZone = new Map(
      featuredPlaces.map((place) => [place.timeZone, place]),
    );
    setAllPlaces(
      Array.from(
        new Map(
          [
            ...featuredPlaces,
            ...getSupportedTimeZones().map(
              (zone) => featuredByZone.get(zone) ?? placeFromTimeZone(zone),
            ),
          ].map((place) => [place.timeZone, place]),
        ).values(),
      ),
    );

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!preferencesReady) return;
    try {
      window.localStorage.setItem(
        "timewhere:preferences",
        JSON.stringify({ selectedZone, clockZones, hour12, weatherUnit }),
      );
    } catch (error) {
      console.warn("TimeWhere could not save preferences.", error);
    }
  }, [clockZones, hour12, preferencesReady, selectedZone, weatherUnit]);

  useEffect(() => {
    setPreferencesReady(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }

      if (event.key === "Escape") setSearchOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!searchOpen) return;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => searchRef.current?.focus());

    const keepFocusInDialog = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !searchDialogRef.current) return;
      const focusable = Array.from(
        searchDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", keepFocusInDialog);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", keepFocusInDialog);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [searchOpen]);

  const viewDate = useMemo(
    () =>
      now
        ? new Date(now.getTime() + shiftHours * 60 * 60 * 1000)
        : null,
    [now, shiftHours],
  );
  const selectedPlace = getPlace(selectedZone);
  const selectedTime = viewDate
    ? formatZonedTime(viewDate, selectedZone, hour12)
    : null;
  const watchedWeatherZones = useMemo(
    () =>
      [selectedZone, ...clockZones]
        .filter((zone, index, zones) => zones.indexOf(zone) === index)
        .slice(0, 7),
    [clockZones, selectedZone],
  );
  const watchedWeatherKey = watchedWeatherZones.join("|");

  useEffect(() => {
    let active = true;
    for (const timeZone of watchedWeatherZones) {
      const place = getPlace(timeZone);
      setWeatherLoading((current) => ({ ...current, [timeZone]: true }));
      setWeatherErrors((current) => {
        const next = { ...current };
        delete next[timeZone];
        return next;
      });
      fetchWeather(place, undefined, weatherRevision > 0)
        .then((forecast) => {
          if (!active) return;
          setWeatherByZone((current) => ({
            ...current,
            [timeZone]: forecast,
          }));
          setWeatherLoading((current) => ({
            ...current,
            [timeZone]: false,
          }));
        })
        .catch((error: unknown) => {
          if (!active) return;
          const message =
            error instanceof Error ? error.message : "Forecast unavailable.";
          setWeatherErrors((current) => ({ ...current, [timeZone]: message }));
          setWeatherLoading((current) => ({
            ...current,
            [timeZone]: false,
          }));
        });
    }
    return () => {
      active = false;
    };
  }, [watchedWeatherKey, weatherRevision]);

  useEffect(() => {
    const interval = window.setInterval(
      () => setWeatherRevision((revision) => revision + 1),
      15 * 60 * 1000,
    );
    return () => window.clearInterval(interval);
  }, []);

  const selectedForecast = weatherByZone[selectedZone];
  const selectedWeather =
    selectedForecast && viewDate
      ? findWeatherPointAt(selectedForecast.hourly, viewDate.getTime()) ??
        selectedForecast.current
      : undefined;
  const dayPhase = selectedTime
    ? selectedTime.hour < 5 || selectedTime.hour >= 21
      ? "night"
      : selectedTime.hour < 8 || selectedTime.hour >= 18
        ? "dusk"
        : "day"
    : "day";
  const atmosphereWeather = selectedWeather?.kind ?? "unknown";

  useEffect(() => {
    document.documentElement.dataset.phase = dayPhase;
    document.documentElement.dataset.weather = atmosphereWeather;
    return () => {
      delete document.documentElement.dataset.phase;
      delete document.documentElement.dataset.weather;
    };
  }, [atmosphereWeather, dayPhase]);

  const searchResults = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const candidates = normalizedQuery
      ? allPlaces.filter((place) =>
          [
            place.city,
            place.country,
            place.timeZone,
            ...(place.aliases ?? []),
          ]
            .join(" ")
            .toLocaleLowerCase()
            .includes(normalizedQuery),
        )
      : featuredPlaces;

    return candidates.slice(0, 8);
  }, [allPlaces, query]);

  const rhythmZones = useMemo(
    () =>
      [selectedZone, ...clockZones]
        .filter((zone, index, zones) => zones.indexOf(zone) === index)
        .slice(0, 5),
    [clockZones, selectedZone],
  );
  const rhythmSlots = useMemo(() => {
    if (!now) return [];

    return Array.from({ length: 25 }, (_, index) => {
      const shift = index - 12;
      const date = new Date(now.getTime() + shift * 60 * 60 * 1000);
      const places = rhythmZones.map((timeZone) => ({
        timeZone,
        time: formatZonedTime(date, timeZone, hour12),
      }));

      return {
        shift,
        places,
        score: places.filter(({ time }) => time.isWorkingHour).length,
      };
    });
  }, [hour12, now, rhythmZones]);
  const bestSlot = rhythmSlots.reduce<(typeof rhythmSlots)[number] | null>(
    (best, slot) => {
      if (!best || slot.score > best.score) return slot;
      if (
        slot.score === best.score &&
        Math.abs(slot.shift) < Math.abs(best.shift)
      ) {
        return slot;
      }
      return best;
    },
    null,
  );

  const selectPlace = useCallback((place: Place) => {
    setSelectedZone(place.timeZone);
    setQuery("");
    setSearchOpen(false);
  }, []);

  const addClock = useCallback((place: Place) => {
    setClockZones((current) =>
      current.includes(place.timeZone)
        ? current
        : [...current, place.timeZone].slice(-6),
    );
    setSelectedZone(place.timeZone);
    setQuery("");
    setSearchOpen(false);
  }, []);

  const dialAngle = selectedTime ? selectedTime.hour * 15 : 0;
  const shiftLabel =
    shiftHours === 0
      ? "Happening now"
      : `${shiftHours > 0 ? "+" : ""}${shiftHours}h from now`;

  const shareMoment = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("zone", selectedZone);
    const shareData = {
      title: `TimeWhere · ${selectedPlace.city}`,
      text: `What time is it in ${selectedPlace.city}?`,
      url: url.toString(),
    };

    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        await navigator.share(shareData);
        setNotice("Shared this place in time.");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url.toString());
        setNotice("Share link copied.");
      } else {
        throw new Error("Clipboard access is unavailable.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("TimeWhere could not share this moment.", error);
      setNotice("Sharing is unavailable in this browser.");
    }
  };

  const captureMoment = async () => {
    if (!viewDate || !selectedTime) {
      setNotice("The moment is still syncing.");
      return;
    }

    try {
      await document.fonts.ready;
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 675;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable.");

      const palettes = {
        day: ["#f5d5b7", "#8fb3bb", "#24333b", "#102027"],
        dusk: ["#df9d7f", "#8d8fac", "#3a435b", "#13252d"],
        night: ["#273e50", "#152b38", "#07151d", "#f3eadc"],
      };
      const [skyOne, skyTwo, skyThree, ink] = palettes[dayPhase];
      const gradient = context.createLinearGradient(0, 0, 1200, 675);
      gradient.addColorStop(0, skyOne);
      gradient.addColorStop(0.5, skyTwo);
      gradient.addColorStop(1, skyThree);
      context.fillStyle = gradient;
      context.fillRect(0, 0, 1200, 675);

      context.globalAlpha = dayPhase === "night" ? 0.42 : 0.2;
      context.fillStyle = "#ffffff";
      for (let index = 0; index < 34; index += 1) {
        const x = (index * 193 + 47) % 1140;
        const y = (index * 89 + 31) % 610;
        context.beginPath();
        context.arc(x, y, index % 4 === 0 ? 1.8 : 1, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;

      context.strokeStyle =
        dayPhase === "night" ? "rgba(243,234,220,.22)" : "rgba(16,32,39,.22)";
      context.lineWidth = 2;
      context.beginPath();
      context.arc(930, 205, 145, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.arc(930, 205, 112, 0, Math.PI * 2);
      context.setLineDash([7, 9]);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = dayPhase === "night" ? "#e9e1cc" : "#ed754c";
      context.shadowColor = context.fillStyle;
      context.shadowBlur = 38;
      const angle = (selectedTime.hour / 24) * Math.PI * 2 - Math.PI / 2;
      context.beginPath();
      context.arc(
        930 + Math.cos(angle) * 145,
        205 + Math.sin(angle) * 145,
        18,
        0,
        Math.PI * 2,
      );
      context.fill();
      context.shadowBlur = 0;

      context.fillStyle = ink;
      context.font = "700 28px Arvo, serif";
      context.fillText("TIMEWHERE", 72, 72);
      context.fillStyle = "#ed754c";
      context.beginPath();
      context.arc(247, 62, 5, 0, Math.PI * 2);
      context.fill();

      context.fillStyle = ink;
      context.font = "500 28px Arvo, serif";
      context.fillText(
        `${selectedPlace.city.toUpperCase()}  ·  ${selectedPlace.country.toUpperCase()}`,
        72,
        168,
      );
      context.font = "400 112px Stoke, Georgia, serif";
      context.fillText(
        `${selectedTime.shortTime}${selectedTime.period ? ` ${selectedTime.period}` : ""}`,
        64,
        290,
      );
      context.font = "400 24px Arvo, serif";
      context.globalAlpha = 0.72;
      context.fillText(
        `${selectedTime.weekday}, ${selectedTime.date}  ·  ${selectedTime.offset}`,
        72,
        338,
      );
      context.globalAlpha = 1;
      if (selectedWeather) {
        context.fillStyle = ink;
        context.font = "400 20px Arvo, serif";
        context.fillText(
          `${formatTemperature(selectedWeather.temperature, weatherUnit)}  ·  ${weatherDescription(selectedWeather.weatherCode)}  ·  ${formatWind(selectedWeather.windSpeed, weatherUnit)} wind`,
          72,
          380,
        );
      }

      const cardZones = [selectedZone, ...clockZones]
        .filter((zone, index, zones) => zones.indexOf(zone) === index)
        .slice(0, 4);
      cardZones.forEach((timeZone, index) => {
        const place = getPlace(timeZone);
        const time = formatZonedTime(viewDate, timeZone, hour12);
        const x = 72 + index * 270;
        context.fillStyle =
          dayPhase === "night" ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.18)";
        context.beginPath();
        context.roundRect(x, 448, 244, 126, 8);
        context.fill();
        context.fillStyle = ink;
        context.font = "400 19px Stoke, Georgia, serif";
        context.fillText(place.city, x + 20, 483);
        context.font = "400 38px Stoke, Georgia, serif";
        context.fillText(
          `${time.shortTime}${time.period ? ` ${time.period}` : ""}`,
          x + 20,
          535,
        );
        context.globalAlpha = 0.62;
        context.font = "400 14px Arvo, serif";
        context.fillText(time.offset, x + 20, 560);
        context.globalAlpha = 1;
      });

      context.fillStyle = ink;
      context.globalAlpha = 0.58;
      context.font = "400 15px Arvo, serif";
      context.fillText("One moment. Many places.", 72, 630);
      context.textAlign = "right";
      context.fillText(
        shiftHours === 0 ? "HAPPENING NOW" : `${shiftHours > 0 ? "+" : ""}${shiftHours} HOURS FROM NOW`,
        1128,
        630,
      );

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error("The moment card could not be rendered."));
        }, "image/png");
      });
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = `timewhere-${selectedPlace.city
        .toLocaleLowerCase()
        .replaceAll(/[^a-z0-9]+/g, "-")}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
      setNotice("Moment card saved as an image.");
    } catch (error) {
      console.error("TimeWhere could not create a moment card.", error);
      setNotice("This browser could not create the image.");
    }
  };

  return (
    <>
      <LaunchSplash />
      <main className="timewhere-shell">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="TimeWhere home">
          Time<span>Where</span>
          <i />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#world">World clocks</a>
          <a href="#weather">Weather</a>
          <a href="#radar">Overlap radar</a>
          <a href="#bridge">Time bridge</a>
          <a href="#field-notes">Field notes</a>
        </nav>
        <div className="header-actions">
          <button
            className="format-toggle"
            type="button"
            aria-pressed={hour12}
            onClick={() => setHour12((current) => !current)}
          >
            {hour12 ? "12H" : "24H"}
          </button>
          <button
            className="share-button"
            type="button"
            onClick={shareMoment}
            aria-label="Share this timezone"
          >
            <Icon name="share" />
          </button>
          <button
            className="capture-button"
            type="button"
            onClick={captureMoment}
            disabled={!selectedTime}
            aria-label="Download this moment as an image"
            title="Download moment card"
          >
            <Icon name="download" />
          </button>
          <div className="live-status">
            <span />
            Live
          </div>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">
            <Icon name="spark" />
            Wherever you are, whenever they are
          </p>
          <div className="hero-location">
            <span>{selectedPlace.city}</span>
            <span>{selectedPlace.country}</span>
          </div>

          <button
            className="search-trigger"
            type="button"
            onClick={() => {
              setSearchOpen(true);
              requestAnimationFrame(() => searchRef.current?.focus());
            }}
            aria-haspopup="dialog"
          >
            <Icon name="search" />
            Find a city or timezone
            <span>⌘ K</span>
          </button>

          <div className="hero-time" aria-live="polite">
            {selectedTime ? (
              <ClockDigits
                value={selectedTime.time}
                period={selectedTime.period}
              />
            ) : (
              <span className="clock-loading">--:--</span>
            )}
          </div>

          <div className="hero-date">
            <span>
              {selectedTime
                ? `${selectedTime.weekday}, ${selectedTime.date}`
                : "Finding your place in time"}
            </span>
            <span>{selectedTime?.offset}</span>
            <span>Day {selectedTime?.dayOfYear ?? "---"}</span>
          </div>
          <div className="hero-weather" aria-live="polite">
            {selectedWeather ? (
              <>
                <WeatherIcon
                  kind={selectedWeather.kind}
                  isDay={selectedTime?.hour !== undefined && selectedTime.hour >= 6 && selectedTime.hour < 19}
                />
                <strong>
                  {formatTemperature(selectedWeather.temperature, weatherUnit)}
                </strong>
                <span>{weatherDescription(selectedWeather.weatherCode)}</span>
                <span>{formatWind(selectedWeather.windSpeed, weatherUnit)} wind</span>
              </>
            ) : weatherLoading[selectedZone] ? (
              <span>Reading the sky in {selectedPlace.city}…</span>
            ) : weatherErrors[selectedZone] ? (
              <span>Forecast unavailable · the clock remains live</span>
            ) : null}
          </div>
        </div>

        <div
          className={`day-visual weather-${atmosphereWeather}`}
          aria-hidden="true"
        >
          <div className="weather-atmosphere">
            {selectedWeather && (
              <WeatherIcon
                kind={selectedWeather.kind}
                isDay={selectedTime?.hour !== undefined && selectedTime.hour >= 6 && selectedTime.hour < 19}
              />
            )}
          </div>
          <div
            className="day-orbit"
            style={{ "--orbit-angle": `${dialAngle}deg` } as CSSProperties}
          >
            <div className="day-orbit-track" />
            <div className="day-sun">
              <span />
            </div>
          </div>
          <div className="horizon">
            <span>06</span>
            <span>NOON</span>
            <span>18</span>
          </div>
          <p>
            {selectedTime?.isWorkingHour
              ? "A good moment to connect"
              : dayPhase === "night"
                ? "Night has settled here"
                : dayPhase === "dusk"
                  ? "The day is changing shape"
                  : "Slow hours on this side of the world"}
          </p>
        </div>
      </section>

      <WeatherForecast
        forecast={selectedForecast}
        viewedAt={viewDate?.getTime() ?? 0}
        unit={weatherUnit}
        onUnitChange={setWeatherUnit}
        loading={Boolean(weatherLoading[selectedZone])}
        error={weatherErrors[selectedZone]}
      />

      <section className="world-section" id="world">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Your world board</p>
            <h2>One moment. Many places.</h2>
          </div>
          <button
            className="add-clock-button"
            type="button"
            onClick={() => {
              setSearchOpen(true);
              requestAnimationFrame(() => searchRef.current?.focus());
            }}
          >
            <Icon name="plus" />
            Add a place
          </button>
        </div>

        <div className="clock-grid">
          {clockZones.map((timeZone) => {
            const place = getPlace(timeZone);
            const time = viewDate
              ? formatZonedTime(viewDate, timeZone, hour12)
              : null;
            const active = timeZone === selectedZone;
            const forecast = weatherByZone[timeZone];
            const weather =
              forecast && viewDate
                ? findWeatherPointAt(forecast.hourly, viewDate.getTime()) ??
                  forecast.current
                : undefined;

            return (
              <article
                className={`world-clock weather-${weather?.kind ?? "unknown"}${active ? " active" : ""}`}
                key={timeZone}
              >
                <button
                  className="world-clock-select"
                  type="button"
                  onClick={() => setSelectedZone(timeZone)}
                  aria-label={`Show ${place.city}`}
                >
                  <span className="world-clock-city">{place.city}</span>
                  <span className="world-clock-country">{place.country}</span>
                  <span className="world-clock-time">
                    <ClockDigits
                      compact
                      value={time?.time ?? "--:--:--"}
                      period={time?.period ?? ""}
                    />
                  </span>
                  <span className="world-clock-weather">
                    {weather ? (
                      <>
                        <WeatherIcon
                          kind={weather.kind}
                          isDay={Boolean(time?.hour !== undefined && time.hour >= 6 && time.hour < 19)}
                        />
                        <strong>
                          {formatTemperature(weather.temperature, weatherUnit)}
                        </strong>
                        <span>{weatherDescription(weather.weatherCode)}</span>
                      </>
                    ) : (
                      <span>
                        {weatherLoading[timeZone]
                          ? "Reading the sky…"
                          : "Weather unavailable"}
                      </span>
                    )}
                  </span>
                  <span className="world-clock-footer">
                    <span>{time?.offset}</span>
                    <span
                      className={
                        time?.isWorkingHour ? "awake-tag" : "quiet-tag"
                      }
                    >
                      {time?.isWorkingHour ? "Working hours" : "Off hours"}
                    </span>
                  </span>
                </button>
                <button
                  className="remove-clock"
                  type="button"
                  onClick={() =>
                    setClockZones((zones) =>
                      zones.filter((zone) => zone !== timeZone),
                    )
                  }
                  aria-label={`Remove ${place.city}`}
                >
                  <Icon name="close" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="radar-section" id="radar">
        <div className="radar-heading">
          <div>
            <p className="section-kicker">24-hour overlap radar</p>
            <h2>Find the room in the day.</h2>
          </div>
          <div className="radar-best">
            <span>Strongest shared window</span>
            <strong>
              {bestSlot
                ? `${bestSlot.score} of ${rhythmZones.length} in working hours`
                : "Scanning the day"}
            </strong>
            {bestSlot && (
              <button type="button" onClick={() => setShiftHours(bestSlot.shift)}>
                Jump to {bestSlot.shift === 0 ? "now" : `${bestSlot.shift > 0 ? "+" : ""}${bestSlot.shift}h`}
                <span aria-hidden="true"> ↗</span>
              </button>
            )}
          </div>
        </div>

        <div className="radar-legend" aria-hidden="true">
          <span><i className="focus" />Working hours</span>
          <span><i className="awake" />Awake</span>
          <span><i className="quiet" />Night</span>
          <span className="radar-instruction">Select any hour to move the time bridge</span>
        </div>

        <div className="radar-scroll">
          <div className="radar-matrix">
            <div className="radar-axis-label">Place</div>
            {rhythmSlots.map((slot) => (
              <div className="radar-axis" key={`axis-${slot.shift}`}>
                {slot.shift % 4 === 0
                  ? slot.shift === 0
                    ? "NOW"
                    : `${slot.shift > 0 ? "+" : ""}${slot.shift}H`
                  : ""}
              </div>
            ))}
            {rhythmZones.map((timeZone) => {
              const place = getPlace(timeZone);
              const placeTime = viewDate
                ? formatZonedTime(viewDate, timeZone)
                : undefined;
              const placeForecast = weatherByZone[timeZone];
              const placeWeather =
                placeForecast && viewDate
                  ? findWeatherPointAt(
                      placeForecast.hourly,
                      viewDate.getTime(),
                    ) ?? placeForecast.current
                  : undefined;

              return (
                <div className="radar-row" key={timeZone}>
                  <div className="radar-place">
                    <strong>{place.city}</strong>
                    <span className="radar-place-weather">
                      {placeWeather && (
                        <WeatherIcon kind={placeWeather.kind} isDay={Boolean(placeTime && placeTime.hour >= 6 && placeTime.hour < 19)} />
                      )}
                      {placeWeather
                        ? `${formatTemperature(placeWeather.temperature, weatherUnit)} · ${weatherDescription(placeWeather.weatherCode)}`
                        : place.timeZone}
                    </span>
                  </div>
                  {rhythmSlots.map((slot) => {
                    const zoned = slot.places.find(
                      (entry) => entry.timeZone === timeZone,
                    )?.time;
                    if (!zoned) return null;
                    const tone = zoned.isWorkingHour
                      ? "focus"
                      : zoned.hour >= 6 && zoned.hour < 22
                        ? "awake"
                        : "quiet";

                    return (
                      <button
                        type="button"
                        className={`${tone}${slot.shift === shiftHours ? " selected" : ""}${slot.shift === bestSlot?.shift ? " best" : ""}`}
                        key={`${timeZone}-${slot.shift}`}
                        onClick={() => setShiftHours(slot.shift)}
                        aria-label={`${place.city}, ${zoned.weekday} ${zoned.shortTime}${zoned.period ? ` ${zoned.period}` : ""}, ${tone} hours, shift ${slot.shift} hours`}
                        title={`${place.city} · ${zoned.shortTime}${zoned.period ? ` ${zoned.period}` : ""} · ${zoned.weekday}`}
                      >
                        <span>
                          {zoned.shortTime}
                          {zoned.period ? ` ${zoned.period}` : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bridge-section" id="bridge">
        <div className="bridge-copy">
          <p className="section-kicker">The time bridge</p>
          <h2>What if we met later?</h2>
          <p>
            Slide through the day and see every place move together. No date
            math, no tab juggling.
          </p>
        </div>
        <div className="bridge-control">
          <div className="bridge-status">
            <span>{shiftLabel}</span>
            {shiftHours !== 0 && (
              <button type="button" onClick={() => setShiftHours(0)}>
                Reset to now
              </button>
            )}
          </div>
          <input
            aria-label="Shift viewed time"
            type="range"
            min="-12"
            max="12"
            step="1"
            value={shiftHours}
            onChange={(event) => setShiftHours(Number(event.target.value))}
          />
          <div className="bridge-range">
            <span>12 hours ago</span>
            <span>12 hours ahead</span>
          </div>
          <div className="bridge-times">
            {[selectedZone, ...clockZones]
              .filter((zone, index, zones) => zones.indexOf(zone) === index)
              .slice(0, 4)
              .map((timeZone) => {
                const place = getPlace(timeZone);
                const time = viewDate
                  ? formatZonedTime(viewDate, timeZone, hour12)
                  : null;
                const placeForecast = weatherByZone[timeZone];
                const weather =
                  placeForecast && viewDate
                    ? findWeatherPointAt(
                        placeForecast.hourly,
                        viewDate.getTime(),
                      ) ?? placeForecast.current
                    : undefined;
                return (
                  <div key={timeZone}>
                    <span>{place.city}</span>
                    <strong>
                      {time
                        ? `${time.shortTime}${time.period ? ` ${time.period}` : ""}`
                        : "--:--"}
                    </strong>
                    <span>{time?.weekday.slice(0, 3)}</span>
                    {weather && (
                      <span className="bridge-weather">
                        <WeatherIcon
                          kind={weather.kind}
                          isDay={Boolean(time?.hour !== undefined && time.hour >= 6 && time.hour < 19)}
                        />
                        {formatTemperature(weather.temperature, weatherUnit)}
                      </span>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      <FeedbackPanel />

      <SiteFooter />

      {searchOpen && (
        <div
          className="search-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSearchOpen(false);
          }}
        >
          <div
            ref={searchDialogRef}
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Find a city or timezone"
          >
            <div className="search-input-wrap">
              <Icon name="search" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Try Tokyo, UTC, or America/..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setSearchOpen(false);
                  if (event.key === "Enter" && searchResults[0]) {
                    addClock(searchResults[0]);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <Icon name="close" />
              </button>
            </div>
            <p className="search-label">
              {query ? "Matching places" : "Popular places"}
            </p>
            <div className="search-results">
              {searchResults.map((place) => (
                <div className="search-result" key={place.timeZone}>
                  <button type="button" onClick={() => selectPlace(place)}>
                    <span>{place.city}</span>
                    <small>
                      {place.country} · {place.timeZone}
                    </small>
                  </button>
                  <button
                    className="result-add"
                    type="button"
                    onClick={() => addClock(place)}
                    aria-label={`Add ${place.city} to your world board`}
                  >
                    {clockZones.includes(place.timeZone) ? (
                      <Icon name="check" />
                    ) : (
                      <Icon name="plus" />
                    )}
                  </button>
                </div>
              ))}
              {searchResults.length === 0 && (
                <p className="empty-search">
                  No place found. Try a country, city, or IANA region.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      {notice && (
        <button
          className="toast"
          type="button"
          onClick={() => setNotice("")}
          role="status"
        >
          <Icon name="check" />
          {notice}
        </button>
      )}
      </main>
    </>
  );
}
