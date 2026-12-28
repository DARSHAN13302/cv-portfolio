document.addEventListener('DOMContentLoaded', function () {
  var printButton = document.getElementById('print-resume');
  if (printButton) printButton.addEventListener('click', function () { window.print(); });

  var themeToggle = document.getElementById('theme-toggle');
  var root = document.documentElement;

  function applyTheme(theme) {
    var isLight = theme === 'light';
    if (isLight) root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      var label = themeToggle.querySelector('.theme-label');
      var icon = themeToggle.querySelector('.theme-icon');
      if (label) label.textContent = isLight ? 'Dark' : 'Light';
      if (icon) icon.textContent = isLight ? '☾' : '☼';
    }
  }

  try {
    var savedTheme = localStorage.getItem('darshan-portfolio-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') applyTheme(savedTheme);
  } catch (error) {
    // Theme preference storage is optional; the site remains usable without it.
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      try {
        localStorage.setItem('darshan-portfolio-theme', nextTheme);
      } catch (error) {
        // Theme still changes for the current page when storage is unavailable.
      }
    });
  }

  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('primary-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      toggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !expanded);
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
      });
    });
  }

  var filters = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('.project-card[data-category]');
  var status = document.getElementById('project-filter-status');

  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      var category = button.getAttribute('data-filter');
      var visible = 0;

      filters.forEach(function (item) {
        var active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      cards.forEach(function (card) {
        var categories = (card.getAttribute('data-category') || '').split(/\s+/);
        var show = category === 'all' || categories.indexOf(category) !== -1;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (status) {
        status.textContent = category === 'all'
          ? 'Showing all featured projects.'
          : 'Showing ' + visible + ' featured projects in ' + category + '.';
      }
    });
  });

  document.querySelectorAll('[data-year]').forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });
});
