import { StarColor, Brightness } from "@/types";

export const STAR_COLORS: Record<StarColor, { label: string; hex: string; description: string }> = {
  blue: { label: "Blue Giant", hex: "#93C5FD", description: "Hot, young, and massive star" },
  white: { label: "White Star", hex: "#F5F5F5", description: "Bright and stable main-sequence star" },
  yellow: { label: "Yellow Dwarf", hex: "#FDE68A", description: "Sun-like star, steady and warm" },
  orange: { label: "Orange Dwarf", hex: "#FCA86B", description: "Long-lived and calm star" },
  red: { label: "Red Giant", hex: "#FCA5A5", description: "Cool, ancient, and colossal star" },
};

export const STAR_BRIGHTNESS: Record<Brightness, { label: string; description: string }> = {
  very_bright: { label: "Exceptional", description: "Visible in heavily light-polluted cities" },
  bright: { label: "Bright", description: "Easily visible to the naked eye" },
  medium: { label: "Medium", description: "Visible on a clear night" },
  dim: { label: "Subtle", description: "Requires dark skies or binoculars" },
};

export const OCCASION_CONFIG: Record<string, { label: string; emoji: string; highlightColor: string; constellationHint: string }> = {
  love:        { label: "Love",        emoji: "❤️",  highlightColor: "#FCA5A5", constellationHint: "Lyra" },
  birthday:    { label: "Birthday",    emoji: "🎂",  highlightColor: "#FDE68A", constellationHint: "Leo" },
  wedding:     { label: "Wedding",     emoji: "💍",  highlightColor: "#F5F5F5", constellationHint: "Cygnus" },
  anniversary: { label: "Anniversary", emoji: "🥂",  highlightColor: "#C9A84C", constellationHint: "Orion" },
  graduation:  { label: "Graduation",  emoji: "🎓",  highlightColor: "#93C5FD", constellationHint: "Aquila" },
  newborn:     { label: "Newborn",     emoji: "👶",  highlightColor: "#FCA86B", constellationHint: "Ursa Minor" },
  friendship:  { label: "Friendship",  emoji: "🤝",  highlightColor: "#22D3EE", constellationHint: "Gemini" },
  dream:       { label: "Dream",       emoji: "🌙",  highlightColor: "#A78BFA", constellationHint: "Cygnus" },
};

export const CONSTELLATIONS = [
  "Andromeda", "Aquarius", "Aquila", "Aries", "Auriga", "Bootes", "Cancer", 
  "Canis Major", "Canis Minor", "Capricornus", "Cassiopeia", "Centaurus", 
  "Cepheus", "Cetus", "Corona Borealis", "Crux", "Cygnus", "Draco", 
  "Eridanus", "Gemini", "Hercules", "Hydra", "Leo", "Libra", "Lupus", 
  "Lyra", "Ophiuchus", "Orion", "Pegasus", "Perseus", "Pisces", 
  "Sagittarius", "Scorpius", "Taurus", "Ursa Major", "Ursa Minor", "Virgo"
];
