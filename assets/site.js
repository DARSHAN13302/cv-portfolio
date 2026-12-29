document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');
  var fontSelect = document.getElementById('font-select');
  var accentSelect = document.getElementById('accent-select');

  function safelyRead(key, allowed, fallback) {
    try {
      var value = localStorage.getItem(key);
      return allowed.indexOf(value) !== -1 ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function safelyWrite(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      // Preferences still apply to the current page when storage is unavailable.
    }
  }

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

  function applyFont(font) {
    if (font === 'editorial' || font === 'mono') root.setAttribute('data-font', font);
    else root.removeAttribute('data-font');
    if (fontSelect) fontSelect.value = font;
  }

  function applyAccent(accent) {
    if (accent === 'violet' || accent === 'mint') root.setAttribute('data-accent', accent);
    else root.removeAttribute('data-accent');
    if (accentSelect) accentSelect.value = accent;
  }

  var savedTheme = safelyRead('darshan-portfolio-theme', ['light', 'dark'], 'dark');
  var savedFont = safelyRead('darshan-portfolio-font', ['sans', 'editorial', 'mono'], 'sans');
  var savedAccent = safelyRead('darshan-portfolio-accent', ['ocean', 'violet', 'mint'], 'ocean');
  applyTheme(savedTheme);
  applyFont(savedFont);
  applyAccent(savedAccent);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var nextTheme = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      safelyWrite('darshan-portfolio-theme', nextTheme);
    });
  }

  if (fontSelect) {
    fontSelect.addEventListener('change', function () {
      var value = ['sans', 'editorial', 'mono'].indexOf(fontSelect.value) !== -1
        ? fontSelect.value : 'sans';
      applyFont(value);
      safelyWrite('darshan-portfolio-font', value);
    });
  }

  if (accentSelect) {
    accentSelect.addEventListener('change', function () {
      var value = ['ocean', 'violet', 'mint'].indexOf(accentSelect.value) !== -1
        ? accentSelect.value : 'ocean';
      applyAccent(value);
      safelyWrite('darshan-portfolio-accent', value);
    });
  }

  var printButton = document.getElementById('print-resume');
  if (printButton) {
    printButton.addEventListener('click', function () {
      window.print();
    });
  }

  var copyFeedback = document.getElementById('copy-feedback');
  document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy') || '';
      if (!value) return;

      function showCopyResult(success) {
        if (copyFeedback) {
          copyFeedback.textContent = success
            ? 'Email address copied to clipboard.'
            : 'Copy is unavailable in this browser. Select the email address above.';
        }
        button.setAttribute('aria-label', success ? 'Email address copied' : 'Copy unavailable');
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(function () {
          showCopyResult(true);
        }).catch(function () {
          showCopyResult(false);
        });
      } else {
        var helper = document.createElement('textarea');
        helper.value = value;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        var success = false;
        try {
          success = document.execCommand('copy');
        } catch (error) {
          success = false;
        }
        helper.remove();
        showCopyResult(success);
      }
    });
  });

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
