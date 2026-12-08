# pro

The personal site at [kaustubhhiware.in](https://kaustubhhiware.in). It is one static page.

## Commands

You need Node.js and the packages from `npm install`.

- `make build`: build the site into `docs/`.
- `make start`: build, then serve `docs/` at http://localhost:3000.
- `make test`: run the tests with `node:test`. They include a WCAG AAA contrast check for each season.

## Edit the content

The files `bio.js`, `work.js`, `education.js`, `papers.js`, `talks.js` and `_themes.js` in `src/data/` are JavaScript modules. Edit one, then run `make build`.

All design values (colors, fonts, sizes, motion) live only in `src/globals.css`.

## Seasons

The site has four seasons: spring, summer, fall and winter. `SeasonByMonth` in `src/data/_themes.js` picks the season from the month. The button in the nav switches the season with a glitch effect. Each season sets its own colors, falling emoji, motion, portrait background and favicon.

## Name language

A button in the nav switches the hero name and the nav name between languages. The names are in `src/data/bio.js`.

## Sounds

Clicks play a sound, and a mute button in the nav turns them off. The settings are in `src/data/sounds.json`. The sound files come from the MIT-licensed [button-sounds](https://www.npmjs.com/package/button-sounds) package by Josh Comeau. The build copies them into `docs/sounds/` with the license.

## Credits

- Color palettes have been provided by [u/marinemotion](https://www.reddit.com/user/marinemotion/)
- [PowerGlitch](https://www.npmjs.com/package/powerglitch) for the glitch effect.
- Bricolage Grotesque and Instrument Sans fonts, from [Fontsource](https://fontsource.org).
- [button-sounds](https://www.npmjs.com/package/button-sounds) by Josh Comeau for the click sounds.
