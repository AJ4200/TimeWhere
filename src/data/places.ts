export interface Place {
  city: string;
  country: string;
  timeZone: string;
  aliases?: string[];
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
  },
  {
    city: "New York",
    country: "United States",
    timeZone: "America/New_York",
    aliases: ["nyc", "manhattan"],
  },
  {
    city: "Los Angeles",
    country: "United States",
    timeZone: "America/Los_Angeles",
    aliases: ["la", "hollywood"],
  },
  {
    city: "London",
    country: "United Kingdom",
    timeZone: "Europe/London",
    aliases: ["uk", "england"],
  },
  {
    city: "Paris",
    country: "France",
    timeZone: "Europe/Paris",
  },
  {
    city: "Dubai",
    country: "United Arab Emirates",
    timeZone: "Asia/Dubai",
    aliases: ["uae"],
  },
  {
    city: "Mumbai",
    country: "India",
    timeZone: "Asia/Kolkata",
    aliases: ["bombay", "kolkata", "india"],
  },
  {
    city: "Singapore",
    country: "Singapore",
    timeZone: "Asia/Singapore",
  },
  {
    city: "Tokyo",
    country: "Japan",
    timeZone: "Asia/Tokyo",
  },
  {
    city: "Seoul",
    country: "South Korea",
    timeZone: "Asia/Seoul",
  },
  {
    city: "Sydney",
    country: "Australia",
    timeZone: "Australia/Sydney",
  },
  {
    city: "Auckland",
    country: "New Zealand",
    timeZone: "Pacific/Auckland",
  },
  {
    city: "São Paulo",
    country: "Brazil",
    timeZone: "America/Sao_Paulo",
    aliases: ["sao paulo"],
  },
  {
    city: "Mexico City",
    country: "Mexico",
    timeZone: "America/Mexico_City",
  },
  {
    city: "Cairo",
    country: "Egypt",
    timeZone: "Africa/Cairo",
  },
  {
    city: "Reykjavík",
    country: "Iceland",
    timeZone: "Atlantic/Reykjavik",
    aliases: ["reykjavik"],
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
