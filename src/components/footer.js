import React from "react";
import './footer.css';

import Tooltip from './tooltip';
import { FaHeart} from 'react-icons/fa';

import Bio from '../data/bio';

export class Footer extends React.Component {
  years() {
    const startYear = 2021;
    const currentYear = new Date().getFullYear();

    return (
        startYear === currentYear ? startYear : startYear + "-" + currentYear
    );
  }

  getBGSource() {
    return window.getComputedStyle(document.documentElement).getPropertyValue('--bg-source');
  }

  render() {
    return (
      <footer className="footer">
        Made with &nbsp;
        <Tooltip text="Easter egg! (3/5)">
          <a className="love" href="https://youtu.be/dQw4w9WgXcQ" aria-label="Love"
            target="_blank" rel="noopener noreferrer">
              <FaHeart aria-hidden="true" />
          </a>
        </Tooltip>

        &nbsp; by &nbsp;
        <a href="https://kaustubhhiware.in" className="plain-jane"
          target="_blank" rel="noopener noreferrer">
          {Bio.FullName}
        </a>
        &nbsp; © {this.years()}
        &nbsp; 
        <a href="." id="bg-source"
          target="_blank" rel="noopener noreferrer">
          | Background
        </a>
      </footer>
    );
  };
};

  export default Footer;