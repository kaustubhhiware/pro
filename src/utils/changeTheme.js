const changeTheme = (theme, nextTheme) => {
  const root = document.documentElement;

  root.dataset.theme = theme.Name;

  document.getElementById('bg-source').href = theme.Source;
  document.querySelector('meta[name="theme-color"]').setAttribute('content', getComputedStyle(root).getPropertyValue('--primary-color').trim());

  // themer button previews the next theme
  document.getElementById('themer').dataset.theme = nextTheme.Name;
  document.getElementById('themoji').textContent = nextTheme.Emoji;
}

export default changeTheme;
