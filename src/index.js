import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import * as serviceWorker from './serviceWorker';
import ReactGA from 'react-ga4';
import { Bio } from './data/bio';

const IDLE_TIMEOUT_MS = 5000;
const FALLBACK_DELAY_MS = 2000;

ReactDOM.render(<App />, document.getElementById('root'));

// Send analytics after load, in idle time, so it does not block the main thread
const initAnalytics = () => {
  ReactGA.initialize(Bio.GATrackingID);
  ReactGA.send({ hitType: "pageview", page: window.location.pathname + window.location.search });
};

const scheduleAnalytics = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(initAnalytics, { timeout: IDLE_TIMEOUT_MS });
  } else {
    setTimeout(initAnalytics, FALLBACK_DELAY_MS);
  }
};

if (document.readyState === 'complete') {
  scheduleAnalytics();
} else {
  window.addEventListener('load', scheduleAnalytics);
}

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
