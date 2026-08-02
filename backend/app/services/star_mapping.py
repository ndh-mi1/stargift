"""
Mapping logic: color_index & magnitude → UI labels
Dùng chung ở cả backend (API filter) và có thể copy sang frontend constants.

color_index (B-V):
  < 0.0       → Blue   (O/B type: Rigel, Spica)
  0.0–0.6     → White  (A/F type: Sirius, Vega)
  0.6–1.0     → Yellow (G type: Sun-like, Capella)
  1.0–1.5     → Orange (K type: Arcturus, Aldebaran)
  ≥ 1.5       → Red    (M type: Betelgeuse, Antares)

magnitude (apparent):
  < 1.0       → Very Bright
  1.0–3.0     → Bright
  3.0–5.0     → Medium
  ≥ 5.0       → Dim

color_index = None → treat as White (most common catalog gap)
"""

from typing import Literal

StarColor = Literal["blue", "white", "yellow", "orange", "red"]
StarBrightness = Literal["very_bright", "bright", "medium", "dim"]


def color_from_index(color_index: float | None) -> StarColor:
    if color_index is None:
        return "white"
    if color_index < 0.0:
        return "blue"
    if color_index < 0.6:
        return "white"
    if color_index < 1.0:
        return "yellow"
    if color_index < 1.5:
        return "orange"
    return "red"


def brightness_from_magnitude(magnitude: float | None) -> StarBrightness:
    if magnitude is None:
        return "medium"
    if magnitude < 1.0:
        return "very_bright"
    if magnitude < 3.0:
        return "bright"
    if magnitude < 5.0:
        return "medium"
    return "dim"


# Magnitude ranges cho từng nhãn brightness (dùng ở SQL filter)
BRIGHTNESS_RANGES: dict[StarBrightness, tuple[float | None, float | None]] = {
    "very_bright": (None, 1.0),   # magnitude < 1.0
    "bright":      (1.0,  3.0),   # 1.0 ≤ magnitude < 3.0
    "medium":      (3.0,  5.0),   # 3.0 ≤ magnitude < 5.0
    "dim":         (5.0,  None),   # magnitude ≥ 5.0
}

# Color index ranges cho từng nhãn màu (dùng ở SQL filter)
COLOR_RANGES: dict[StarColor, tuple[float | None, float | None]] = {
    "blue":   (None, 0.0),
    "white":  (0.0,  0.6),
    "yellow": (0.6,  1.0),
    "orange": (1.0,  1.5),
    "red":    (1.5,  None),
}

# Gợi ý chòm sao theo "dịp tặng" — đây là UI theming, KHÔNG phải DB filter
# Frontend dùng để highlight constellation hoặc đổi copy, không phải query param
OCCASION_CONSTELLATION_HINTS: dict[str, list[str]] = {
    "love":         ["Orion", "Lyra", "Cygnus", "Leo"],
    "birthday":     ["Leo", "Aquarius", "Gemini", "Sagittarius"],
    "wedding":      ["Cygnus", "Lyra", "Gemini", "Corona Borealis"],
    "anniversary":  ["Orion", "Cassiopeia", "Leo", "Lyra"],
    "graduation":   ["Aquila", "Sagittarius", "Aquarius", "Bootes"],
    "newborn":      ["Ursa Minor", "Ursa Major", "Perseus", "Draco"],
    "friendship":   ["Gemini", "Canis Major", "Canis Minor", "Orion"],
    "dream":        ["Cygnus", "Aquarius", "Pegasus", "Lyra"],
    "hope":         ["Perseus", "Cassiopeia", "Aquila", "Bootes"],
}
