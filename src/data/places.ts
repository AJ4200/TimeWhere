export interface Place {
  city: string;
  country: string;
  timeZone: string;
  aliases?: string[];
  latitude?: number;
  longitude?: number;
}

export const featuredPlaces: Place[] = [
  {
    city: "UTC",
    country: "Coordinated Universal Time",
    timeZone: "UTC",
    aliases: ["gmt", "zulu", "universal"],
  },
  {
    city: "Johannesburg",
    country: "South Africa",
    timeZone: "Africa/Johannesburg",
    aliases: ["joburg", "soweto", "pretoria"],
    latitude: -26.2041,
    longitude: 28.0473,
  },
  {
    city: "New York",
    country: "United States",
    timeZone: "America/New_York",
    aliases: ["nyc", "manhattan"],
    latitude: 40.7128,
    longitude: -74.006,
  },
  {
    city: "Los Angeles",
    country: "United States",
    timeZone: "America/Los_Angeles",
    aliases: ["la", "hollywood"],
    latitude: 34.0522,
    longitude: -118.2437,
  },
  {
    city: "London",
    country: "United Kingdom",
    timeZone: "Europe/London",
    aliases: ["uk", "england"],
    latitude: 51.5074,
    longitude: -0.1278,
  },
  {
    city: "Paris",
    country: "France",
    timeZone: "Europe/Paris",
    latitude: 48.8566,
    longitude: 2.3522,
  },
  {
    city: "Dubai",
    country: "United Arab Emirates",
    timeZone: "Asia/Dubai",
    aliases: ["uae"],
    latitude: 25.2048,
    longitude: 55.2708,
  },
  {
    city: "Mumbai",
    country: "India",
    timeZone: "Asia/Kolkata",
    aliases: ["bombay", "kolkata", "india"],
    latitude: 19.076,
    longitude: 72.8777,
  },
  {
    city: "Singapore",
    country: "Singapore",
    timeZone: "Asia/Singapore",
    latitude: 1.3521,
    longitude: 103.8198,
  },
  {
    city: "Tokyo",
    country: "Japan",
    timeZone: "Asia/Tokyo",
    latitude: 35.6762,
    longitude: 139.6503,
  },
  {
    city: "Seoul",
    country: "South Korea",
    timeZone: "Asia/Seoul",
    latitude: 37.5665,
    longitude: 126.978,
  },
  {
    city: "Sydney",
    country: "Australia",
    timeZone: "Australia/Sydney",
    latitude: -33.8688,
    longitude: 151.2093,
  },
  {
    city: "Auckland",
    country: "New Zealand",
    timeZone: "Pacific/Auckland",
    latitude: -36.8509,
    longitude: 174.7645,
  },
  {
    city: "São Paulo",
    country: "Brazil",
    timeZone: "America/Sao_Paulo",
    aliases: ["sao paulo"],
    latitude: -23.5505,
    longitude: -46.6333,
  },
  {
    city: "Mexico City",
    country: "Mexico",
    timeZone: "America/Mexico_City",
    latitude: 19.4326,
    longitude: -99.1332,
  },
  {
    city: "Cairo",
    country: "Egypt",
    timeZone: "Africa/Cairo",
    latitude: 30.0444,
    longitude: 31.2357,
  },
  {
    city: "Reykjavík",
    country: "Iceland",
    timeZone: "Atlantic/Reykjavik",
    aliases: ["reykjavik"],
    latitude: 64.1466,
    longitude: -21.9426,
  },
];

export function placeFromTimeZone(timeZone: string): Place {
  const parts = timeZone.split("/");
  const city = parts.at(-1)?.replaceAll("_", " ") ?? timeZone;
  const country = parts[0].replaceAll("_", " ");

  return { city, country, timeZone };
}

export function getPlace(timeZone: string) {
  return (
    featuredPlaces.find((place) => place.timeZone === timeZone) ??
    placeFromTimeZone(timeZone)
  );
}
