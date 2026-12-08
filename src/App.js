import React from 'react';
import './App.css';

import {Placard, ToggleLang} from './components/placard';
import Content from './components/content';
import {SyncTheme} from './components/themer';
import Footer from './components/footer';

import {Bio, LangDefault} from './data/bio';

class App extends React.Component {
  // sync theme and language labels with the DOM first time
  componentDidMount() {
    document.documentElement.style.setProperty('--lang-index', (LangDefault-1).toString());

    SyncTheme();
    ToggleLang();

    console.log('Easter egg 4/5 - The links light up like a bulb when you hover over them.');
    console.log('Easter egg 5/5 - You have to find that yourself. It\'s different on desktop and mobile.');
    console.log('Once you find it, email me with the title \'Easter egg 5 ?????\' at ', Bio.URLs.Email)
  }

  render() {
    /*
      You sly dog, you come to the source code, looking for the fifth easter egg ?
      I suppose you deserve to find out.
      Desktop - The scroll bar switches the text and accent color on hover.
      Mobile - The timeline moves to the left, desktop's timeline is right-aligned.
      Email me with the title "I see through your tricks, task master"
    */

    return (
      <div className="App">
        <div className="contain">
          <div id="superset">
              <Placard/>
              <Content/>
          </div>
          <Footer/>
        </div>
      </div>
    );
  }
}

export default App;
