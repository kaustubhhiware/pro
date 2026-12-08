import React from "react";
import './themer.css';
import Tooltip from './tooltip';
import changeTheme from './../utils/changeTheme.js';
import circularIncrement from './../utils/utils.js';

import {Themes, ThemeDefault} from '../data/_themes';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const GLITCH_DURATION_MS = 1500;
const THEME_SWITCH_DELAY_MS = 1000;

let currentIndex = ThemeDefault;

const nextIndex = () => circularIncrement(currentIndex, Themes.length);

// apply the current theme to the DOM parts React does not own
export function SyncTheme() {
  changeTheme(Themes[currentIndex], Themes[nextIndex()]);
}

export function ToggleThemes() {
  currentIndex = nextIndex();
  SyncTheme();
}

export async function ToggleThemesWrapper() {
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
    ToggleThemes();
    return;
  }

  try {
    const { PowerGlitch } = await import('powerglitch');
    const { containers } = PowerGlitch.glitch('.glitch', {
      playMode: 'always',
      timing: {
        duration: GLITCH_DURATION_MS,
        iterations: 1,
      }
    });
    // clones are visual only: hide them from screen readers and remove duplicate ids
    containers.forEach((container) => {
      [...container.firstElementChild.children].slice(1).forEach((clone) => {
        clone.setAttribute('aria-hidden', 'true');
        clone.inert = true;
        clone.removeAttribute('id');
        clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
      });
    });
  } catch(error) {
    console.log(error);
  }

  setTimeout(ToggleThemes, THEME_SWITCH_DELAY_MS)
}

export const Themer = () => {
  const next = Themes[circularIncrement(ThemeDefault, Themes.length)];

  return (
    <div className="themer-row">
      <Tooltip text="Easter egg! (2/3)" placement="left">
        <button id="themer" data-theme={next.Name} aria-label="Switch theme" onClick={ToggleThemesWrapper}>
          <span role="img" aria-hidden="true" id="themoji">
            {next.Emoji}
          </span>
        </button>
      </Tooltip>
    </div>
  );
};

export default Themer;
