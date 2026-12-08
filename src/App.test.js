import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import App from './App';

const META_THEME_COLOR = '<meta name="theme-color" content="#000000">';
const FIRST_THEME_NAME = 'spring';

beforeEach(() => {
  document.head.innerHTML = META_THEME_COLOR;
  document.documentElement.dataset.theme = FIRST_THEME_NAME;
});

test('renders the name as the page heading', () => {
  const { container } = render(<App />);
  expect(container.querySelectorAll('h1')).toHaveLength(1);
});

test('filtering talks by type hides the other talks', () => {
  const { container, getByText } = render(<App />);
  const talkCount = () => container.querySelectorAll('#talks .timeline-item').length;
  const before = talkCount();
  fireEvent.click(getByText(/Podcast \[/));
  expect(talkCount()).toBeLessThan(before);
});
