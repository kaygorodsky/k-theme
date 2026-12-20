// ==UserScript==
// @name K-theme • меню по клику
// @namespace https://github.com/kaygorodsky/k-theme
// @version 2.0.3
// @match https://shikimori.io/*
// @match https://shikimori.one/*
// @match https://shikimori.me/*
// @grant none
// @run-at document-end
// ==/UserScript==
(() => {
  'use strict';
  const selector = '.l-top_menu-v2 .menu-dropdown.main';
  if (document.documentElement.hasAttribute('data-k-menu-installed')) return;
  document.documentElement.setAttribute('data-k-menu-installed', '');
  let disposePrevious = () => {};
  function install() {
    const menu = document.querySelector(selector);
    if (!menu || menu.hasAttribute('data-k-click')) return;
    disposePrevious();
    const trigger = menu.querySelector(':scope > .trigger.mobile');
    const panel = menu.querySelector(':scope > .submenu');
    if (!trigger || !panel) return;
    const ctrl = new AbortController();
    const opts = {capture:true, signal:ctrl.signal};
    menu.setAttribute('data-k-click', '');
    trigger.setAttribute('role', 'button');
    trigger.setAttribute('aria-label', 'Меню');
    trigger.tabIndex = 0;
    panel.id ||= 'k-navigation';
    trigger.setAttribute('aria-controls', panel.id);
    // Keep the site's own links and contain only the main menu's pointer events.
    const open = () => menu.classList.contains('active');
    function change(next) {
      menu.classList.toggle('active', next);
      trigger.setAttribute('aria-expanded', String(next));
      panel.inert = !next;
    }
    change(false);
    for (const type of ['mouseover','mouseout','mouseenter','mouseleave']) {
      menu.addEventListener(type, e => {
        if (!menu.contains(e.relatedTarget)) e.stopImmediatePropagation();
      }, opts);
    }
    for (const type of ['mousedown','focus','click']) {
      trigger.addEventListener(type, e => {
        e.stopImmediatePropagation();
        if (type === 'click') change(!open());
      }, opts);
    }
    trigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) change(!open());
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        change(true);
        panel.querySelector('a[href]')?.focus({preventScroll:true});
      }
    }, opts);
    panel.addEventListener('click', e => {
      if (e.target.closest('a[href]')) change(false);
    }, {signal:ctrl.signal});
    function outside(e) {
      if (open() && !menu.contains(e.target)) change(false);
    }
    document.addEventListener('click', outside, opts);
    document.addEventListener('focusin', outside, opts);
    document.addEventListener('keydown', e => {
      if (open() && e.key === 'Escape') {
        e.preventDefault();
        change(false);
        trigger.focus({preventScroll:true});
      }
    }, opts);
    function dispose() {
      change(false);
      ctrl.abort();
      menu.removeAttribute('data-k-click');
      disposePrevious = () => {};
    }
    disposePrevious = dispose;
    document.addEventListener('turbolinks:before-cache', dispose, opts);
    document.addEventListener('turbolinks:before-render', dispose, opts);
  }
  document.addEventListener('turbolinks:load', install);
  install();
})();
