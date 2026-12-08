/*
Tile, Ink and Glyph are the favicon colors of each season. Ink is the border and shadow. Glyph is the K.
Each season is a token set in globals.css, selected by the data-theme attribute.
SeasonByMonth is the single source for the default season. The build inlines it
in the page head so the first paint already has the right colors.
*/
export const Themes = [
    { Name: "spring", Emoji: "🌸", Tile: "#91123A", Ink: "#3A0A1A", Glyph: "#FFF1F4" },
    { Name: "summer", Emoji: "🏖️", Tile: "#005060", Ink: "#05262B", Glyph: "#E8F5F6" },
    { Name: "fall", Emoji: "🍁", Tile: "#792600", Ink: "#2E1405", Glyph: "#FFE3B8" },
    { Name: "winter", Emoji: "❄️", Tile: "#1A4A87", Ink: "#0A2638", Glyph: "#F8FAFC" },
];

// index = month, 0 is January
export const SeasonByMonth = [
    "winter", "winter",
    "spring", "spring",
    "summer", "summer", "summer", "summer", "summer",
    "fall", "fall",
    "winter",
];

export default Themes;
