/*
Colors and background images live in index.css, under [data-theme="<Name>"].
The Source field here is for attribution, shown in the footer.
*/
export const Themes = [
    {
        Name: "spring",
        Emoji: "🌸",
        Source: "https://unsplash.com/photos/bBWHtMOvxKY",
    },
    {
        Name: "summer",
        Emoji: "🏖️",
        Source: "https://unsplash.com/photos/okVXy9tG3KY",
    },
    {
        Name: "fall",
        Emoji: "🍁",
        Source: "https://unsplash.com/photos/a-close-up-of-a-tree-with-red-and-yellow-leaves-XTzQ9Z2jZgI",
    },
    {
        Name: "winter",
        Emoji: "🌊",
        Source: "https://wallpapercave.com/the-great-wave-off-kanagawa-hd-wallpapers",
    },
];




export default Themes;

// public/index.html sets data-theme from the month before first paint
const _month = new Date().getMonth() + 1; // 1-12
const _monthTheme =
    _month >= 3 && _month <= 4 ? "spring" :
    _month >= 5 && _month <= 9 ? "summer" :
    _month >= 10               ? "fall" :
                                 "winter";
const _index = Themes.findIndex(t => t.Name === (document.documentElement.dataset.theme || _monthTheme));

export const ThemeDefault = Math.max(_index, 0);
