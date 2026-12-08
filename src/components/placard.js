import React from "react";
import './placard.css';
import Tooltip from './tooltip';
import circularIncrement from './../utils/utils.js';
import changeLang from  './../utils/changeLang.js';

import {Bio, LangDefault} from '../data/bio';
import { FaGithub, /*FaInstagram,*/ FaLinkedinIn, FaTwitter } from 'react-icons/fa';
import { SiGooglescholar } from "react-icons/si";
import { IoMail } from "react-icons/io5";

const PROFILE_PIC = `${process.env.PUBLIC_URL}/images/profile.webp`;
const PROFILE_PIC_SIZE = 500;

export function ToggleLang() {
  let index = window.getComputedStyle(document.documentElement).getPropertyValue('--lang-index');
  
  index = index - "0" || 0;
  index = circularIncrement(index, Bio.Name.length);
  let next_index = circularIncrement(index, Bio.Name.length);
  changeLang(Bio.Name[index], Bio.Name[next_index])

  document.documentElement.style.setProperty('--lang-index', (index).toString());
}

const SOCIALS = [
  { label: 'Twitter', href: Bio.URLs.Twitter, Icon: FaTwitter },
  { label: 'LinkedIn', href: Bio.URLs.LinkedIn, Icon: FaLinkedinIn },
  { label: 'GitHub', href: Bio.URLs.Github, Icon: FaGithub },
  { label: 'Google Scholar', href: Bio.URLs.GoogleScholar, Icon: SiGooglescholar },
  { label: 'Email', href: "mailto:" + Bio.URLs.Email, Icon: IoMail, sameTab: true },
];

export const Placard = () => {
  return (
    <header className="placard">
    <div className="sidecard glitch">
    <img src={PROFILE_PIC} width={PROFILE_PIC_SIZE} height={PROFILE_PIC_SIZE} fetchpriority="high" decoding="async" className="placard-image" alt="Portrait of Kaustubh Hiware"/>

    <div className="placard-heading">
      <h1 className="placard-title">
        <span id="lang-name-text">{Bio.Name[LangDefault].Name}</span>
      </h1>
      <Tooltip text="Easter egg! (1/3)" placement="bottom">
        <button id="lang-switcher" aria-label="Switch name language" onClick={ToggleLang}>
          <span aria-hidden="true" id="next-lang-emoji">
            {Bio.Name[circularIncrement(parseInt(LangDefault), Bio.Name.length)].Emoji}
          </span>
        </button>
      </Tooltip>
    </div>

    <div className="placard-role">
      {Bio.Role}
    </div>

    <div className="placard-location">
      {Bio.Location}
    </div>
    <hr />

    <div className="social">
      {SOCIALS.map(({ label, href, Icon, sameTab }) => (
        <a key={label} href={href} aria-label={label}
          rel="noopener noreferrer" target={sameTab ? undefined : "_blank"}>
          <Icon aria-hidden="true" />
        </a>
      ))}
    </div>

    </div>
    </header>
  );
};

export default Placard;
