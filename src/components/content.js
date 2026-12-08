import React, { useState } from "react";
import './content.css';
import { FaYoutube } from 'react-icons/fa';
import { RiSlideshowFill } from "react-icons/ri";

import Themer from './themer';
import PossiblyEmptyLink from "./possiblyEmptyLink";
import Timeline from "./timeline";

import Bio from '../data/bio';
import Work from '../data/work';
import Papers from '../data/papers';
import Talks from '../data/talks';
import Education from '../data/education';

export const Content = () => {
  // somewhat complex object, so formatting earlier on
  var talkLinkFarm = {};
  Talks.PreviousTalks.forEach((talk) => {
    talkLinkFarm[talk.Title] = [
      {text: <span> <FaYoutube /></span>, link: talk.URLs.Video, hover_text: "Video"},
      {text: <span> <RiSlideshowFill /></span>, link: talk.URLs.Slides, hover_text:"Slides"}
    ];
  });
  const [talkFilter, setTalkFilter] = useState(null);

  return (
    <main>
    <Themer />

    {/* Intro */}
    <section className="content-card glitch" id="intro">
      <h2 className="content-card-title">
        Hello, I'm {Bio.FirstName}! <span className="wave" role="img" aria-label="waving hand">👋</span>
      </h2>
      <div className="content-card-content" id="intro-content">
        {Bio.Intro}
      </div>
    </section>

    {/* Experience */}
    <section className="content-card glitch" id="work">
      <h2 className="content-card-title">
        Work Experience
      </h2>
      <div className="content-card-content">
        {Work.map((job) => (
          <Timeline
            When={job.When}
            Title={job.Role}
            Logo={job.Company.Logo}
            LogoWidth={job.Company.LogoWidth}
            LogoHeight={job.Company.LogoHeight}
            Subtitle={job.Company.Name}
            SubtitleLink={job.Company.URL}
            key={job.Role}
            // Description={job.Description}
          />
        ))}
      </div>
    </section>

    {/* Talks */}
    <section className="content-card glitch" id="talks">
      <h2 className="content-card-title">
        Talks
      </h2>
      <div className="content-card-content">
        <p>
          As a speaker, I strive for a balance between information and entertainment. Infotainment, if you will.
        </p>
        <hr className="breather"/>

        <div className="talk-filters" role="group" aria-label="Filter talks by type">
          <button
            className={`talk-filter-btn${talkFilter === null ? ' active' : ''}`}
            aria-pressed={talkFilter === null}
            onClick={() => setTalkFilter(null)}
          >All [{Talks.PreviousTalks.length}]</button>
          {Object.entries(Talks.TypeEmojiMap).map(([type, emoji]) => (
            <button
              key={type}
              className={`talk-filter-btn${talkFilter === type ? ' active' : ''}`}
              aria-pressed={talkFilter === type}
              onClick={() => setTalkFilter(type)}
            >{emoji} {type} [{Talks.PreviousTalks.filter(t => t.Type === type).length}]</button>
          ))}
        </div>

        {Talks.PreviousTalks.filter(talk => talkFilter === null || talk.Type === talkFilter).map((talk) => (
          <Timeline
            When={talk.When}
            Emoji={(talk.Type ? `${Talks.TypeEmojiMap[talk.Type] || ''} ` : '')}
            Title={talk.Title}
            TitleLink={talk.URLs.Primary}
            Subtitle={talk.Venue}
            SupplementaryLinks={talkLinkFarm[talk.Title]}
            DescriptionLine={talk.Description}
            Description={[]}
            key={talk.Title}
          />
          ))}
      </div>
    </section>

    {/* Publications */}
    <section className="content-card glitch" id="publications">
      <h2 className="content-card-title">
        Publications
      </h2>
      <div className="content-card-content">
        <p>Fun fact: I have an&nbsp;
        <PossiblyEmptyLink href={Bio.Erdos.URL} text="Erdős" alt_text="."/>
        &nbsp;number of {Bio.Erdos.Number}.
        </p>
        <hr className="breather"/>

        {Papers.map((paper) => (
          <Timeline
            When={paper.When}
            Title={paper.Title}
            TitleLink={paper.URL}
            Subtitle={paper.Venue.Full}
            // DescriptionLine={paper.Authors}
            Description={[]}
            key={paper.Title}
          />
        ))}
      </div>
    </section>

    {/* Education */}
    <section className="content-card glitch" id="education">
      <h2 className="content-card-title">
        Education
      </h2>
      <div className="content-card-content">
        {Education.map((school) => (
          <Timeline 
            When={school.When}
            Title={school.Name}
            Logo={school.Logo}
            LogoWidth={school.LogoWidth}
            LogoHeight={school.LogoHeight}
            TitleLink={school.URL}
            Subtitle={school.Degree}
            Description={school.Description}
            key={school.Name}
          />
        ))}
      </div>
    </section>
    </main>

    );
  };

  export default Content;
