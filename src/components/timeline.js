import React from "react";
import './timeline.css';
import PossiblyEmptyLink from "./possiblyEmptyLink";

export class Timeline extends React.Component {
  /*
  When
  Emoji => appears before title
  Role => Title / TitleLink
  SupplementaryLinks - array of links
  Company => Subtitle
  Description (list) / DescriptionLine
  */
  render() {
    var supplements = this.props.SupplementaryLinks || [];
    const hasDescription = this.props.Description?.length > 0 || this.props.DescriptionLine;
    return (
      <div className={`timeline-item${this.props.Logo ? ' has-logo' : ''}`}>
        <span className="duration">
          {this.props.When}
        </span>
        { this.props.Logo && <div className="timeline-img-column">
          <img
            className={"timeline-img"}
            src={this.props.Logo}
            width={this.props.LogoWidth}
            height={this.props.LogoHeight}
            loading="lazy"
            decoding="async"
            alt=""/>
        </div>}
        <h3 className="timeline-title">
          {this.props.Emoji}
          <PossiblyEmptyLink
            text={this.props.Title}
            href={this.props.TitleLink}
            alt_text={this.props.Title} />
        </h3>

        <div className="timeline-body">
          <div className="timeline-subtitle">
            <PossiblyEmptyLink
              text={this.props.Subtitle}
              href={this.props.SubtitleLink}
              alt_text={this.props.Subtitle} />
            {supplements.map( (supplement, index) => (
              <PossiblyEmptyLink
                text={supplement.text}
                href={supplement.link}
                alt_text=""
                is_icon={true}
                hover_text={supplement.hover_text}
                key={index} />
            ))}
          </div>

          {hasDescription && <div className="timeline-description">
            {/*
              Only one of Description (array of strings)
              or DescriptionLine should be used.
            */}
            {this.props.Description?.length > 0 && (
              <ul>
                {this.props.Description.map((line) => (
                  <li className="timeline-list-item" key={line}>
                    {line}
                  </li>
                ))}
              </ul>
            )}

            {this.props.DescriptionLine && <p>{this.props.DescriptionLine}</p>}
          </div>}
        </div>
      </div>
    );
  }
}

export default Timeline;
