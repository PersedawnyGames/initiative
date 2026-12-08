/* ==========================================================================
   Initiative — site behaviour
   Every renderer bails out quietly if its target element is not on the page,
   so this one file can be loaded by all pages.
   ========================================================================== */

(function () {
  'use strict';

  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* Escape anything that comes out of data.js before it hits innerHTML. */
  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---- Mobile nav ------------------------------------------------------ */
  function initNav() {
    var toggle = $('.nav__toggle');
    var links  = $('.nav__links');
    if (!toggle || !links) return;

    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    // Mark the current page in the nav.
    var here = location.pathname.split('/').pop() || 'index.html';
    $$('a', links).forEach(function (a) {
      if (a.getAttribute('href') === here) {
        a.classList.add('is-active');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---- Fill in FC details anywhere marked with data-fc ----------------- */
  function initFcBindings() {
    if (typeof FC === 'undefined') return;

    $$('[data-fc]').forEach(function (el) {
      var value = FC[el.dataset.fc];
      if (value === undefined) return;
      el.textContent = value;
    });

    $$('[data-fc-href]').forEach(function (el) {
      var value = FC[el.dataset.fcHref];
      if (!value) return;
      el.setAttribute('href', value);
      if (value !== '#') {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      }
    });
  }

  /* ---- Live FC details from the Lodestone ------------------------------ */
  // Shows the saved values from data.js first, then swaps in live ones —
  // and says so out loud next to the numbers, so "is this actually live?"
  // has a visible, checkable answer instead of needing to trust the JS.
  function relTime(ms) {
    var mins = Math.max(0, Math.round((Date.now() - ms) / 60000));
    if (mins < 1)  return 'just now';
    if (mins < 60) return mins + (mins === 1 ? ' minute ago' : ' minutes ago');
    var hrs = Math.round(mins / 60);
    if (hrs < 24)  return hrs + (hrs === 1 ? ' hour ago' : ' hours ago');
    var days = Math.round(hrs / 24);
    return days + (days === 1 ? ' day ago' : ' days ago');
  }

  function initLiveFc() {
    if (typeof Lodestone === 'undefined' || typeof FC === 'undefined') return;

    var statusEl = $('[data-render="fc-status"]');
    function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }

    Lodestone.freeCompany(
      function (live, fetchedAt) {
        Object.keys(live).forEach(function (key) { FC[key] = live[key]; });
        initFcBindings();
        setStatus('<span class="is-live">●</span> Live from the Lodestone · fetched ' + esc(relTime(fetchedAt)));
      },
      function (err, cached) {
        setStatus(cached
          ? 'Showing saved figures from ' + esc(relTime(cached.time)) + ' — Lodestone unreachable right now'
          : 'Showing saved figures — Lodestone unreachable right now');
      }
    );
  }

  /* ---- Icons (inline SVG, no image files needed) ----------------------- */
  var ICONS = {
    sword:  '<path d="M6 42l6-6M14 34L38 10l6-6v8L20 40l-6 2-2-6z"/><path d="M8 38l6 6"/>',
    users:  '<circle cx="18" cy="17" r="6"/><path d="M6 40c0-6.6 5.4-12 12-12s12 5.4 12 12"/><path d="M32 12a6 6 0 010 11"/><path d="M34 28c4.8 1.4 8 5.8 8 11"/>',
    sprout: '<path d="M24 42V22"/><path d="M24 22C24 14 18 8 8 8c0 10 6 16 16 14z"/><path d="M24 26c0-6 5-11 14-11 0 8-5 13-14 12z"/>',
    house:  '<path d="M6 21L24 6l18 15"/><path d="M11 20v22h26V20"/><path d="M20 42V29h8v13"/>'
  };

  function icon(name) {
    return '<svg class="card__icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" ' +
           'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
           (ICONS[name] || '') + '</svg>';
  }

  /* ---- Home: activity cards ------------------------------------------- */
  function renderActivities() {
    var host = $('[data-render="activities"]');
    if (!host || typeof ACTIVITIES === 'undefined') return;

    host.innerHTML = ACTIVITIES.map(function (a) {
      return '<article class="card reveal">' +
               icon(a.icon) +
               '<h3>' + esc(a.title) + '</h3>' +
               '<p>' + esc(a.text) + '</p>' +
             '</article>';
    }).join('');
  }

  /* ---- Home: event of the week (the Saturday event) ---------------------
     Shows whatever is on the calendar for this Saturday (today, if it is
     Saturday). Give an event an `image` in data.js to show its poster. If
     nothing single-day is scheduled that Saturday, the whole section hides. */
  function renderFeaturedEvent() {
    var section = $('[data-render="featured-event"]');
    var host = section && $('[data-feat="list"]', section);
    if (!host || typeof EVENTS === 'undefined') return;

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var sat = calAddDays(today, (6 - today.getDay() + 7) % 7);
    var dateFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

    var list = calNormalize(EVENTS).filter(function (ev) {
      return calSameDay(ev.start, sat) && calSameDay(ev.end, ev.start);
    }).sort(function (a, b) { return String(a.time || '').localeCompare(String(b.time || '')); });

    if (!list.length) { section.hidden = true; return; }

    host.innerHTML = list.map(function (ev) {
      var col = calTypeColor(ev.type);
      var local = calLocalTime(ev);
      var isToday = calSameDay(sat, today);
      var media = ev.image
        ? '<img src="' + esc(ev.image) + '" alt="' + esc(ev.title) + ' — event poster" loading="lazy">'
        : '<div class="feat__ph"><span>' + esc(ev.title) + '</span><small>Poster coming soon</small></div>';
      return '<article class="feat reveal">' +
               '<div class="feat__media">' + media + '</div>' +
               '<div class="feat__body">' +
                 '<div class="feat__tags">' +
                   (isToday ? '<span class="feat__today">Today!</span>' : '') +
                   (ev.type ? '<span class="feat__type" style="--pill-color:' + col.hex + ';--pill-rgb:' + col.rgb + '">' +
                      '<i class="cal__filter-dot"></i>' + esc(ev.type) + '</span>' : '') +
                 '</div>' +
                 '<h3 class="feat__title">' + esc(ev.title) + '</h3>' +
                 '<p class="feat__when"><strong>' + esc(dateFmt.format(ev.start)) + '</strong>' +
                   (ev.time ? ' · ' + esc(ev.time) + (local ? ' <span>(' + esc(local) + ' your time)</span>' : '') : '') + '</p>' +
                 (ev.detail ? '<p class="feat__detail">' + esc(ev.detail) + '</p>' : '') +
                 '<div class="feat__actions">' +
                   '<a class="btn btn--solid" href="events.html">Full calendar</a>' +
                   '<a class="btn btn--ghost" href="#" data-fc-href="discord">Join the Discord</a>' +
                 '</div>' +
               '</div>' +
             '</article>';
    }).join('');
    section.hidden = false;
  }

  /* ---- Events: Sprout Night content log --------------------------------- */
  function renderSproutNight() {
    var host = $('[data-render="sprout-night"]');
    if (!host || typeof SPROUT_NIGHT_CONTENT === 'undefined') return;

    if (!SPROUT_NIGHT_CONTENT.length) {
      host.innerHTML = '<div class="empty-state">Nothing logged yet.</div>';
      return;
    }

    host.innerHTML = SPROUT_NIGHT_CONTENT.map(function (group) {
      var items = group.items || [];
      return '<div class="sprout-log__group">' +
               '<div class="sprout-log__label">' + esc(group.category) + '</div>' +
               '<ul class="sprout-log__list">' +
                 items.map(function (title) {
                   return '<li class="sprout-log__item">' +
                            icon('sword') +
                            '<span>' + esc(title) + '</span>' +
                          '</li>';
                 }).join('') +
               '</ul>' +
             '</div>';
    }).join('');
  }

  /* ---- Roster (live from the Lodestone, with search) ------------------- */
  function renderRoster() {
    var host = $('[data-render="roster"]');
    if (!host || typeof MEMBERS === 'undefined' || typeof RANKS === 'undefined') return;

    var search  = $('#roster-search');
    var count   = $('[data-roster-count]');
    var members = MEMBERS.slice();   // replaced by live data when it arrives
    var LODESTONE = 'https://eu.finalfantasyxiv.com/lodestone/character/';

    // Discord names and community roles only live in data.js, so they're
    // looked up by Lodestone ID and survive live updates and name changes.
    var community = {};
    MEMBERS.forEach(function (m) { if (m.id) community[m.id] = m; });

    var DISCORD_ICON =
      '<svg class="member__discord-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.25.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.64-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42s.96-2.42 2.16-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42s.95-2.42 2.15-2.42c1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42z"/></svg>';

    function rankOf(m) {
      for (var i = 0; i < RANKS.length; i++) {
        if (RANKS[i].name === m.rank) return { index: i, label: RANKS[i].label };
      }
      return null;
    }

    function initials(name) {
      return name.split(/\s+/).map(function (w) { return w.charAt(0); })
                 .join('').slice(0, 2).toUpperCase();
    }

    // Leadership only, in RANKS order, alphabetical within each rank.
    // A character marked `altOf: '<main character id>'` in data.js is folded
    // into that character's card instead of getting a card of its own.
    function roster() {
      var list = members
        .map(function (m) {
          var rank  = rankOf(m);
          var extra = community[m.id] || {};
          return rank && {
            name: m.name, id: m.id, portrait: m.portrait,
            rankIndex: rank.index, rankLabel: extra.rankLabel || rank.label,
            discord: extra.discord || '', role: extra.role || '',
            altOf: extra.altOf || '', alts: [], hidden: !!extra.hidden
          };
        })
        .filter(function (m) {
          if (!m || m.hidden) return false;
          return typeof ROSTER_SHOW === 'undefined' || ROSTER_SHOW.indexOf(m.rankLabel) !== -1;
        });

      var byId = {};
      list.forEach(function (m) { byId[m.id] = m; });

      list = list.filter(function (m) {
        var main = m.altOf && byId[m.altOf];
        if (!main) return true;          // no main on the roster → keep own card
        main.alts.push(m);
        return false;
      });

      // Cards are ordered by the title shown on them (ROSTER_ORDER in data.js);
      // anything not listed there falls back to its in-game rank order.
      function place(m) {
        var i = (typeof ROSTER_ORDER !== 'undefined') ? ROSTER_ORDER.indexOf(m.rankLabel) : -1;
        return i === -1 ? 1000 + m.rankIndex : i;
      }

      return list.sort(function (a, b) {
        return place(a) - place(b) || a.name.localeCompare(b.name);
      });
    }

    function matches(m, q) {
      var names = [m.name].concat(m.alts.map(function (a) { return a.name; }));
      return !q || [names.join(' '), m.rankLabel, m.role, m.discord].join(' ').toLowerCase().indexOf(q) !== -1;
    }

    // Initials sit underneath the portrait and show through if the image is
    // missing or fails to load.
    function portraitMarkup(c) {
      var linked = /^\d+$/.test(c.id || '');
      var tag    = linked ? 'a' : 'div';
      var attrs  = linked
        ? ' href="' + LODESTONE + c.id + '/" target="_blank" rel="noopener"' +
          ' aria-label="' + esc(c.name) + ' on the Lodestone"'
        : '';

      return '<' + tag + ' class="portrait"' + attrs + '>' +
               '<div class="portrait__frame">' +
                 '<span class="portrait__fallback" aria-hidden="true">' + esc(initials(c.name)) + '</span>' +
                 (c.portrait
                   ? '<img src="' + esc(c.portrait) + '" alt="" width="880" height="1200" loading="lazy" decoding="async">'
                   : '') +
               '</div>' +
               '<span class="portrait__name">' + esc(c.name) + '</span>' +
             '</' + tag + '>';
    }

    function memberMarkup(m) {
      var chars = [m].concat(m.alts);
      var multi = chars.length > 1;

      return '<article class="member' + (multi ? ' member--multi' : '') + '">' +
               (multi
                 ? '<div class="member__portraits">' + chars.map(portraitMarkup).join('') + '</div>'
                 : portraitMarkup(m)) +
               '<div class="member__info">' +
                 '<span class="member__rank">' + esc(m.rankLabel) + '</span>' +
                 (m.role ? '<span class="member__role">' + esc(m.role) + '</span>' : '') +
                 (m.discord
                   ? '<span class="member__discord">' + DISCORD_ICON +
                       '<span class="sr-only">Discord: </span>' + esc(m.discord) + '</span>'
                   : '') +
               '</div>' +
             '</article>';
    }

    function draw() {
      var q    = (search && search.value || '').trim().toLowerCase();
      var all  = roster();
      var list = all.filter(function (m) { return matches(m, q); });

      host.innerHTML = list.length
        ? '<div class="roster-grid">' + list.map(memberMarkup).join('') + '</div>'
        : '<div class="empty-state">' + (q ? 'No members match that search.' : 'No members listed yet.') + '</div>';

      if (count) {
        count.textContent = q
          ? list.length + ' of ' + all.length + ' members'
          : all.length + (all.length === 1 ? ' member' : ' members');
      }
    }

    // Image errors don't bubble, so listen in the capture phase — one
    // listener covers every portrait, however often the roster re-renders.
    host.addEventListener('error', function (e) {
      if (e.target.tagName === 'IMG') e.target.hidden = true;
    }, true);

    if (search) search.addEventListener('input', draw);

    draw();

    // Swap in the live member list; if the Lodestone can't be reached, the
    // saved copy from data.js simply stays on screen.
    if (typeof Lodestone !== 'undefined') {
      Lodestone.members(function (list) {
        members = list;
        draw();
      });
    }
  }

  /* ---- Members page: everyone below Council, live from the Lodestone ---
     The whole roster is fetched once in the background (Lodestone.allMembers
     pages through it internally), then paginated for display client-side —
     so flipping pages here is instant, and filtering/sorting can see
     everyone rather than just whatever page happens to be loaded.

     Sorted by rank then name: the Lodestone always returns members ranked
     highest-first, so the rank order they arrive in is used as-is (rather
     than hard-coding this FC's specific rank names), with an alphabetical
     sort by name inside each rank.

     Once the roster is in, job levels are looked up one character page at a
     time (a few at once, not all ~490 simultaneously) to tag anyone with a
     level 90+ combat job, gatherer or crafter. That's a lot of extra
     requests through the same proxies, so tags fill in gradually — a filter
     applied before they've all landed will only match whoever's been
     checked so far. ---------------------------------------------------- */
  function renderAllMembers() {
    var host       = $('[data-render="all-members"]');
    if (!host) return;

    var search     = $('#members-search');
    var count      = $('[data-members-count]');
    var pageLabel  = $('[data-members-page-label]');
    var prevBtn    = $('[data-members-nav="prev"]');
    var nextBtn    = $('[data-members-nav="next"]');
    var filtersEl  = $('[data-members-filters]');
    var progressEl = $('[data-members-progress]');

    var excluded = {};
    if (typeof RANKS !== 'undefined') {
      RANKS.forEach(function (r) { excluded[r.name] = true; });
    }

    var TAGS = [
      { key: 'combat90',   label: 'Combat',   color: '#e0665c' },
      { key: 'gatherer90', label: 'Gatherer', color: '#7cc576' },
      { key: 'crafter90',  label: 'Crafter',  color: '#e8944a' }
    ];
    var PAGE_SIZE = 50;

    var all     = null;    // full sorted list, or null until the first fetch lands
    var failed  = false;
    var page    = 1;
    var active  = {};      // tag key -> true while that filter pill is on
    var checked = 0;       // how many members have a job-level result so far

    function matches(m, q) {
      return !q || (m.name + ' ' + m.rank).toLowerCase().indexOf(q) !== -1;
    }

    function activeKeys() {
      return TAGS.map(function (t) { return t.key; }).filter(function (k) { return active[k]; });
    }

    function passesFilters(m) {
      var keys = activeKeys();
      if (!keys.length) return true;
      var info = m.jobInfo || {};
      return keys.some(function (k) { return info[k]; });
    }

    // Rank order comes from the Lodestone's own sort (highest rank first)
    // rather than a hard-coded list of this FC's rank names, so it keeps
    // working if custom ranks are ever renamed or reordered in-game.
    function sortByRankThenName(list) {
      var order = {};
      var next  = 0;
      list.forEach(function (m) {
        if (!(m.rank in order)) order[m.rank] = next++;
      });
      return list.slice().sort(function (a, b) {
        return (order[a.rank] - order[b.rank]) || a.name.localeCompare(b.name);
      });
    }

    function jobTagsHtml(info) {
      if (!info) return '';
      return TAGS.map(function (t) {
        return info[t.key]
          ? '<span class="tag" style="color:' + t.color + ';border-color:' + t.color + '">' + t.label + '</span>'
          : '';
      }).join('');
    }

    function memberMiniMarkup(m) {
      return '<div class="member-mini" data-member-id="' + esc(m.id) + '">' +
               '<span class="member-mini__name">' + esc(m.name) + '</span>' +
               '<span class="member-mini__rank">' + esc(m.rank) + '</span>' +
               '<div class="member-mini__tags" data-member-tags>' + jobTagsHtml(m.jobInfo) + '</div>' +
             '</div>';
    }

    function drawFilters() {
      if (!filtersEl) return;
      filtersEl.innerHTML = TAGS.map(function (t) {
        var on = !!active[t.key];
        return '<button type="button" class="cal__filter' + (on ? ' is-active' : '') + '" ' +
                 'data-members-filter="' + t.key + '" aria-pressed="' + on + '" ' +
                 'style="--pill-color:' + t.color + ';--pill-rgb:' + calHexToRgb(t.color) + '">' +
                 '<span class="cal__filter-dot"></span>' + t.label +
               '</button>';
      }).join('');
    }

    function draw() {
      if (all === null) {
        host.innerHTML = '<div class="empty-state">' + (failed
          ? 'Couldn’t reach the Lodestone right now — try again shortly, or see the full ' +
            '<a href="' + (typeof FC !== 'undefined' ? FC.lodestone + 'member/' : '#') +
            '" target="_blank" rel="noopener">member list on the Lodestone</a>.'
          : 'Loading members from the Lodestone… this pages through the whole roster, so it can take a little while.'
        ) + '</div>';
        if (count) count.textContent = '';
        if (pageLabel) pageLabel.textContent = 'Page 1';
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = true;
        if (progressEl) progressEl.textContent = '';
        return;
      }

      var q       = (search && search.value || '').trim().toLowerCase();
      var visible = all.filter(function (m) { return matches(m, q) && passesFilters(m); });

      var totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
      if (page > totalPages) page = totalPages;

      var pageItems = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

      host.innerHTML = pageItems.length
        ? '<div class="member-mini-grid">' + pageItems.map(memberMiniMarkup).join('') + '</div>'
        : '<div class="empty-state">No members match' + ((q || activeKeys().length) ? ' this search or filter.' : '.') + '</div>';

      if (count) {
        count.textContent = visible.length + (visible.length === 1 ? ' member' : ' members') +
          (visible.length !== all.length ? ' (of ' + all.length + ' total)' : '');
      }

      if (pageLabel) pageLabel.textContent = 'Page ' + page + ' of ' + totalPages;
      if (prevBtn) prevBtn.disabled = page <= 1;
      if (nextBtn) nextBtn.disabled = page >= totalPages;

      if (progressEl) {
        progressEl.textContent = checked < all.length
          ? 'Checking job levels… ' + checked + ' of ' + all.length
          : '';
      }
    }

    // A handful of lookups in flight at once, not all ~490 simultaneously —
    // kinder to the free proxies, and no less useful since tags (and any
    // filter watching for them) fill in as each one lands.
    function fetchJobTags(list) {
      if (typeof Lodestone === 'undefined') return;
      var queue = list.filter(function (m) { return !m.jobInfo && /^\d+$/.test(m.id || ''); });
      if (!queue.length) return;

      var CONCURRENCY = 5;
      var inFlight     = CONCURRENCY;
      var dirty        = false;
      var progressTimer = setInterval(function () {
        if (dirty) { dirty = false; draw(); }
      }, 500);

      function settle(m, info) {
        m.jobInfo = info;
        checked++;
        dirty = true;
        var el = host.querySelector('.member-mini[data-member-id="' + m.id + '"] [data-member-tags]');
        if (el) el.innerHTML = jobTagsHtml(info);
        next();
      }

      function next() {
        var m = queue.shift();
        if (!m) {
          inFlight--;
          if (inFlight <= 0) { clearInterval(progressTimer); draw(); }
          return;
        }
        Lodestone.classJob(m.id, function (info) { settle(m, info || {}); }, function () { settle(m, {}); });
      }

      for (var i = 0; i < CONCURRENCY; i++) next();
    }

    function load() {
      if (typeof Lodestone === 'undefined') return;
      failed = false;
      draw();
      Lodestone.allMembers(function (list) {
        var filtered = (list || []).filter(function (m) { return !excluded[m.rank]; });
        all  = sortByRankThenName(filtered);
        page = 1;
        draw();
        fetchJobTags(all);
      }, function () {
        failed = true;
        draw();
      });
    }

    drawFilters();
    draw();
    load();

    if (search) search.addEventListener('input', function () { page = 1; draw(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { page--; draw(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { page++; draw(); });
    if (filtersEl) filtersEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-members-filter]');
      if (!btn) return;
      var key = btn.getAttribute('data-members-filter');
      active[key] = !active[key];
      page = 1;
      drawFilters();
      draw();
    });
  }

  /* ---- Events page: server maintenance from the Lodestone -------------- */
  var DAY_FORMAT  = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  var TIME_FORMAT = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

  // "Thu 17 Sept, 08:00 – 12:00" in the visitor's own time zone.
  function formatRange(start, end) {
    var a = new Date(start);
    var b = new Date(end);
    var from = DAY_FORMAT.format(a) + ', ' + TIME_FORMAT.format(a);
    return DAY_FORMAT.format(a) === DAY_FORMAT.format(b)
      ? from + ' – ' + TIME_FORMAT.format(b)
      : from + ' – ' + DAY_FORMAT.format(b) + ', ' + TIME_FORMAT.format(b);
  }

  function renderMaintenance() {
    var host    = $('[data-render="maintenance"]');
    var section = $('[data-section="maintenance"]');
    if (!host || !section || typeof Lodestone === 'undefined') return;

    var dc = typeof FC !== 'undefined' ? String(FC.dataCenter || '') : '';

    function affectsUs(m) {
      // Only maintenance that takes game worlds offline (not the Mog Station,
      // Companion app or Lodestone website)…
      if (!/\bworlds?\b|data cent(er|re)/i.test(m.title)) return false;
      // …for all worlds, or tagged with our data center, e.g. "[Light] …".
      var scope = m.title.match(/^\[([^\]]+)\]/);
      return !scope || scope[1].toLowerCase().indexOf(dc.toLowerCase()) !== -1;
    }

    Lodestone.maintenance(function (list) {
      var now = Date.now();
      var upcoming = list
        .filter(function (m) { return m.end > now && affectsUs(m); })
        .sort(function (a, b) { return a.start - b.start; });

      section.hidden = !upcoming.length;
      host.innerHTML = upcoming.map(function (m) {
        var live = m.start <= now;
        return '<a class="notice" href="' + esc(m.url) + '" target="_blank" rel="noopener">' +
                 '<span class="notice__status' + (live ? ' is-live' : '') + '">' +
                   (live ? 'Happening now' : 'Upcoming') +
                 '</span>' +
                 '<span class="notice__title">' + esc(m.title) + '</span>' +
                 '<span class="notice__time">' + esc(formatRange(m.start, m.end)) +
                   ' <small>your time</small></span>' +
               '</a>';
      }).join('');
    });
  }

  /* ---- Events page: calendar --------------------------------------------
     Month grid, Monday-first. Every event is drawn as a bar spanning from
     its start day to its end day (a one-day event is just a one-day bar) —
     multiple events on overlapping days stack into their own lane so they
     never cover each other. Filter pills toggle a type's bars on/off;
     clicking a bar opens its full detail below the grid.
     ------------------------------------------------------------------- */
  var CAL_WEEKDAYS      = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var CAL_MONTH_FORMAT  = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });
  var CAL_DEFAULT_COLOR = '#c8a95e';
  var CAL_COLOR_CACHE   = {};

  // "Server Time" (ST) is Central European (Summer) Time — the EU data
  // centers run on CET/CEST, which is what the Lodestone and most EU raiders
  // mean by "ST". Converting through an IANA zone (rather than a fixed
  // UTC+1/+2 offset) means this stays correct across the DST switchover.
  var CAL_SERVER_ZONE = 'Europe/Paris';
  var CAL_LOCAL_TIME_FORMAT = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  var CAL_LOCAL_DAY_FORMAT  = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

  // Resolves a wall-clock date + time *in CAL_SERVER_ZONE* to the real UTC
  // instant it refers to, by comparing a naive UTC guess against how that
  // guess reads back in the target zone and correcting for the difference —
  // the standard way to do zone-aware math with only Date/Intl, no library.
  function calServerTimeToUtc(y, m, d, hh, mm) {
    var guess = new Date(Date.UTC(y, m, d, hh, mm));
    var dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: CAL_SERVER_ZONE, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    });
    var parts = {};
    dtf.formatToParts(guess).forEach(function (p) { parts[p.type] = p.value; });
    var hour = parts.hour === '24' ? 0 : +parts.hour;
    var readBack = Date.UTC(+parts.year, +parts.month - 1, +parts.day, hour, +parts.minute);
    return new Date(guess.getTime() - (readBack - guess.getTime()));
  }

  // ev.time is free text like "20:00 ST" — pulls the leading HH:MM off it
  // and returns that moment formatted in whoever's looking at the page's own
  // time zone, or null if there's no parseable time (multi-day FF14 events,
  // "Drop in any time", etc. — those just don't get a converted reading).
  //
  // For someone far enough from CET (Asia, Australia…) the converted time
  // can land on a different calendar day than the Server Time date shown
  // next to it — read back the instant's date in *their* zone and prefix a
  // day label whenever it doesn't match, so "20:00 ST" on a Friday doesn't
  // silently read as "3:00 AM" without saying that's already Saturday.
  function calLocalTime(ev) {
    var m = /^(\d{1,2}):(\d{2})/.exec(ev.time || '');
    if (!m) return null;
    try {
      var instant = calServerTimeToUtc(ev.start.getFullYear(), ev.start.getMonth(), ev.start.getDate(), +m[1], +m[2]);
      var clock   = CAL_LOCAL_TIME_FORMAT.format(instant);
      var shifted = instant.getFullYear() !== ev.start.getFullYear() ||
                    instant.getMonth() !== ev.start.getMonth() ||
                    instant.getDate() !== ev.start.getDate();
      return shifted ? CAL_LOCAL_DAY_FORMAT.format(instant) + ', ' + clock : clock;
    } catch (e) {
      return null;
    }
  }

  function calParseDate(s) {
    var p = String(s || '').split('-').map(Number);
    return new Date(p[0] || 1970, (p[1] || 1) - 1, p[2] || 1);
  }

  function calAddDays(d, n) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  }

  function calSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function calDiffDays(a, b) {
    return Math.round((b - a) / 86400000);
  }

  // Monday-first week that contains d.
  function calWeekStart(d) {
    return calAddDays(d, -((d.getDay() + 6) % 7));
  }

  // Every Monday-first week needed to fully cover a month, leading/trailing
  // days from neighbouring months included so the grid is always full rows.
  function calMonthWeeks(year, month) {
    var first = new Date(year, month, 1);
    var last  = new Date(year, month + 1, 0);
    var start = calWeekStart(first);
    var end   = calWeekStart(last);
    var weeks = [];

    for (var d = start; d <= end; d = calAddDays(d, 7)) {
      var week = [];
      for (var i = 0; i < 7; i++) week.push(calAddDays(d, i));
      weeks.push(week);
    }
    return weeks;
  }

  function calHexToRgb(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    if (isNaN(n)) return '200, 169, 94';
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(', ');
  }

  function calTypeColor(type) {
    if (!CAL_COLOR_CACHE[type]) {
      var hex = (typeof EVENT_TYPE_COLORS !== 'undefined' && EVENT_TYPE_COLORS[type]) || CAL_DEFAULT_COLOR;
      CAL_COLOR_CACHE[type] = { hex: hex, rgb: calHexToRgb(hex) };
    }
    return CAL_COLOR_CACHE[type];
  }

  function calNormalize(list) {
    var midnight = new Date();
    midnight.setHours(0, 0, 0, 0);

    return list.map(function (ev) {
      var start = calParseDate(ev.date);
      var end   = ev.endDate ? calParseDate(ev.endDate) : start;
      if (end < start) end = start;

      var title = ev.title, detail = ev.detail;

      // Advent-calendar events stay a mystery ("???") until their day, then
      // take their real name and details from the ADVENT list in data.js.
      if (ev.adventDay && typeof ADVENT !== 'undefined') {
        var door = null;
        ADVENT.days.forEach(function (d) { if (d.day === ev.adventDay) door = d; });
        if (door && midnight >= start) {
          title  = door.title;
          detail = door.text;
        } else if (door) {
          title  = '???';
          detail = 'A mystery event \u2014 revealed on the day!';
        }
      }

      return { title: title, time: ev.time, type: ev.type, detail: detail, image: ev.image, start: start, end: end };
    });
  }

  function calTypesIn(list) {
    var seen = [];
    list.forEach(function (ev) {
      if (ev.type && seen.indexOf(ev.type) === -1) seen.push(ev.type);
    });
    return seen;
  }

  // Greedy lane packing for one Monday-first week: events sorted by start
  // day (longest first among ties) each claim the first lane free of any
  // bar that would overlap them, so nothing visually collides.
  function calLayoutWeek(weekStart, events) {
    var weekEnd = calAddDays(weekStart, 6);
    var items = [];

    events.forEach(function (ev) {
      if (ev.end < weekStart || ev.start > weekEnd) return;
      items.push({
        ev: ev,
        colStart: Math.max(0, calDiffDays(weekStart, ev.start)),
        colEnd: Math.min(6, calDiffDays(weekStart, ev.end)),
        continuesBefore: ev.start < weekStart,
        continuesAfter: ev.end > weekEnd
      });
    });

    items.sort(function (a, b) {
      return a.colStart - b.colStart || (b.colEnd - b.colStart) - (a.colEnd - a.colStart);
    });

    var laneEnds = [];
    items.forEach(function (item) {
      var lane = 0;
      while (laneEnds[lane] !== undefined && laneEnds[lane] >= item.colStart) lane++;
      laneEnds[lane] = item.colEnd;
      item.lane = lane;
    });

    return { items: items, lanes: laneEnds.length };
  }

  // Remembers which filter pills are on/off between visits. Wrapped in
  // try/catch because localStorage can throw (private browsing, disabled
  // storage) — the calendar just falls back to "everything shown" then.
  var CAL_FILTER_KEY = 'initiative:cal-filters';

  function calLoadFilters() {
    try {
      var raw = localStorage.getItem(CAL_FILTER_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function calSaveFilters(active) {
    try {
      localStorage.setItem(CAL_FILTER_KEY, JSON.stringify(active));
    } catch (e) {
      // Storage unavailable — filter choice just won't persist this visit.
    }
  }

  function renderCalendar() {
    var host = $('[data-render="calendar"]');
    if (!host || typeof EVENTS === 'undefined') return;

    var monthLabel = $('[data-cal="month"]', host);
    var weekdaysEl = $('[data-cal="weekdays"]', host);
    var gridEl     = $('[data-cal="grid"]', host);
    var filtersEl  = $('[data-cal="filters"]', host);
    var detailEl   = $('[data-cal="detail"]', host);
    var cardsEl    = $('[data-cal="cards"]', host);   // mobile agenda view — optional
    if (!monthLabel || !weekdaysEl || !gridEl || !filtersEl || !detailEl) return;

    var events = calNormalize(EVENTS);
    var types  = calTypesIn(events);
    var saved  = calLoadFilters();
    var active = {};
    types.forEach(function (t) { active[t] = saved.hasOwnProperty(t) ? !!saved[t] : true; });

    var today    = new Date();
    var view     = { year: today.getFullYear(), month: today.getMonth() };
    var rendered = [];   // flat list of visible events, indexed to match each bar's data-cal-idx

    weekdaysEl.innerHTML = CAL_WEEKDAYS.map(function (d) {
      return '<span class="cal__weekday">' + d + '</span>';
    }).join('');

    function drawFilters() {
      filtersEl.innerHTML = types.map(function (t) {
        var on    = active[t];
        var color = calTypeColor(t);
        return '<button type="button" class="cal__filter' + (on ? ' is-active' : '') + '" ' +
                 'data-cal-filter="' + esc(t) + '" aria-pressed="' + on + '" ' +
                 'style="--pill-color:' + color.hex + ';--pill-rgb:' + color.rgb + '">' +
                 '<span class="cal__filter-dot"></span>' + esc(t) +
               '</button>';
      }).join('');
    }

    function closeDetail() {
      detailEl.hidden = true;
      detailEl.innerHTML = '';
    }

    function showDetail(ev) {
      var color = calTypeColor(ev.type);
      var range = calSameDay(ev.start, ev.end)
        ? DAY_FORMAT.format(ev.start)
        : DAY_FORMAT.format(ev.start) + ' – ' + DAY_FORMAT.format(ev.end);
      var localTime = calLocalTime(ev);

      detailEl.hidden = false;
      detailEl.innerHTML =
        '<div class="cal__detail-card" style="border-left-color:' + color.hex + '">' +
          '<button type="button" class="cal__detail-close" aria-label="Close event details">&times;</button>' +
          '<span class="tag" style="color:' + color.hex + ';border-color:' + color.hex + '">' + esc(ev.type) + '</span>' +
          '<h3>' + esc(ev.title) + '</h3>' +
          '<p class="cal__detail-meta">' + esc(range) + (ev.time ? ' · ' + esc(ev.time) : '') +
            (localTime ? ' <small>(' + esc(localTime) + ' your time)</small>' : '') +
          '</p>' +
          (ev.detail ? '<p>' + esc(ev.detail) + '</p>' : '') +
          (ev.image ? '<img class="cal__poster" src="' + esc(ev.image) + '" alt="' + esc(ev.title) + ' \u2014 event poster" loading="lazy">' : '') +
        '</div>';
      detailEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function draw() {
      var weeks = calMonthWeeks(view.year, view.month);
      monthLabel.textContent = CAL_MONTH_FORMAT.format(new Date(view.year, view.month, 1));

      var visible = events.filter(function (ev) { return active[ev.type] !== false; });
      var anyThisMonth = events.some(function (ev) {
        return ev.start.getFullYear() === view.year && ev.start.getMonth() === view.month;
      });
      var anyVisibleThisMonth = visible.some(function (ev) {
        return ev.start.getFullYear() === view.year && ev.start.getMonth() === view.month;
      });

      rendered = [];

      gridEl.innerHTML = weeks.map(function (week) {
        var layout = calLayoutWeek(week[0], visible);
        var lanes  = Math.max(layout.lanes, 1);

        // Day numbers and bars are placed in ONE shared grid (not two stacked
        // grids) so their columns are guaranteed to land on the same tracks —
        // two separate grids with different gaps drift out of alignment by
        // the time you reach the later columns.
        //
        // A full-height bordered cell is drawn behind each day (spanning
        // every lane row) so which column owns which bar is visible, not
        // just mathematically true.
        var cells = week.map(function (day, i) {
          var classes = ['cal__cell'];
          if (i < 6) classes.push('cal__cell--divide');
          if (calSameDay(day, today)) classes.push('cal__cell--today');
          return '<span class="' + classes.join(' ') + '" style="grid-column:' + (i + 1) + ';grid-row:1 / -1;"></span>';
        }).join('');

        var daynums = week.map(function (day, i) {
          var classes = ['cal__daynum'];
          if (day.getMonth() !== view.month) classes.push('cal__daynum--outside');
          if (calSameDay(day, today)) classes.push('cal__daynum--today');
          return '<span class="' + classes.join(' ') + '" style="grid-column:' + (i + 1) + ';grid-row:1;">' +
                   day.getDate() + '</span>';
        }).join('');

        var bars = layout.items.map(function (item) {
          var idx = rendered.length;
          rendered.push(item.ev);

          var color   = calTypeColor(item.ev.type);
          var classes = ['cal__bar'];
          if (item.continuesBefore) classes.push('cal__bar--open-start');
          if (item.continuesAfter) classes.push('cal__bar--open-end');

          var barLocalTime = calLocalTime(item.ev);
          var label = item.ev.title + (item.ev.time
            ? ' — ' + item.ev.time + (barLocalTime ? ' (' + barLocalTime + ' your time)' : '')
            : '');

          return '<button type="button" class="' + classes.join(' ') + '" data-cal-idx="' + idx + '" ' +
                   'style="grid-column:' + (item.colStart + 1) + ' / ' + (item.colEnd + 2) + ';' +
                     'grid-row:' + (item.lane + 2) + ';--bar-color:' + color.hex + ';--bar-rgb:' + color.rgb + ';" ' +
                   'title="' + esc(label) + '">' + esc(item.ev.title) + '</button>';
        }).join('');

        return '<div class="cal__week" style="grid-template-rows:auto repeat(' + lanes + ', 22px);">' +
                 cells + daynums + bars +
               '</div>';
      }).join('');

      gridEl.setAttribute('aria-label', CAL_MONTH_FORMAT.format(new Date(view.year, view.month, 1)) +
        (anyThisMonth && !anyVisibleThisMonth ? ' — all events hidden by filters' : ''));

      if (cardsEl) drawCards(visible, view);
    }

    // Mobile agenda view (see the responsive block in style.css) — the same
    // events as the grid above, but as readable cards instead of tiny bars.
    // Multi-day events (the FF14-wide seasonal ones, currently) are pinned
    // into their own group above the day-by-day list, since they're the
    // ones most likely to still be relevant whenever this gets checked.
    function cardRange(ev) {
      return calSameDay(ev.start, ev.end)
        ? DAY_FORMAT.format(ev.start)
        : DAY_FORMAT.format(ev.start) + ' – ' + DAY_FORMAT.format(ev.end);
    }

    function cardMarkup(ev, featured) {
      var color     = calTypeColor(ev.type);
      var localTime = calLocalTime(ev);
      return '<article class="cal__card' + (featured ? ' cal__card--featured' : '') + '" ' +
               'style="--bar-color:' + color.hex + ';--bar-rgb:' + color.rgb + '">' +
               '<div class="cal__card-head">' +
                 '<span class="cal__card-date' + (calSameDay(ev.start, today) ? ' cal__card-date--today' : '') + '">' +
                   esc(cardRange(ev)) +
                 '</span>' +
                 '<span class="tag" style="color:' + color.hex + ';border-color:' + color.hex + '">' + esc(ev.type) + '</span>' +
               '</div>' +
               '<h3>' + esc(ev.title) + '</h3>' +
               (ev.time ? '<p class="cal__card-time">' + esc(ev.time) +
                 (localTime ? ' <small>(' + esc(localTime) + ' your time)</small>' : '') + '</p>' : '') +
               (ev.detail ? '<p class="cal__card-detail">' + esc(ev.detail) + '</p>' : '') +
               (ev.image ? '<img class="cal__poster" src="' + esc(ev.image) + '" alt="' + esc(ev.title) + ' \u2014 event poster" loading="lazy">' : '') +
             '</article>';
    }

    function drawCards(visible, view) {
      var monthStart = new Date(view.year, view.month, 1);
      var monthEnd   = new Date(view.year, view.month + 1, 0);
      var overlapsMonth = function (ev) { return ev.start <= monthEnd && ev.end >= monthStart; };

      var featured = visible
        .filter(function (ev) { return !calSameDay(ev.start, ev.end) && overlapsMonth(ev); })
        .sort(function (a, b) { return a.start - b.start; });

      var single = visible
        .filter(function (ev) { return calSameDay(ev.start, ev.end) && overlapsMonth(ev); })
        .sort(function (a, b) { return a.start - b.start; });

      if (!featured.length && !single.length) {
        var anyThisMonthAtAll = events.some(overlapsMonth);
        cardsEl.innerHTML = '<div class="empty-state">' +
          (anyThisMonthAtAll ? 'All events hidden by filters.' : 'No events this month.') +
        '</div>';
        return;
      }

      cardsEl.innerHTML =
        (featured.length ? '<div class="cal__cards-label">Ongoing</div>' +
          featured.map(function (ev) { return cardMarkup(ev, true); }).join('') : '') +
        (single.length ? '<div class="cal__cards-label">This month</div>' +
          single.map(function (ev) { return cardMarkup(ev, false); }).join('') : '');
    }

    host.addEventListener('click', function (e) {
      var navBtn = e.target.closest('[data-cal-nav]');
      if (navBtn) {
        var action = navBtn.getAttribute('data-cal-nav');
        if (action === 'today') { view.year = today.getFullYear(); view.month = today.getMonth(); }
        if (action === 'prev')  { view.month--; if (view.month < 0)  { view.month = 11; view.year--; } }
        if (action === 'next')  { view.month++; if (view.month > 11) { view.month = 0;  view.year++; } }
        closeDetail();
        draw();
        return;
      }

      var filterBtn = e.target.closest('[data-cal-filter]');
      if (filterBtn) {
        var t = filterBtn.getAttribute('data-cal-filter');
        active[t] = !active[t];
        calSaveFilters(active);
        drawFilters();
        closeDetail();
        draw();
        return;
      }

      var bar = e.target.closest('[data-cal-idx]');
      if (bar) {
        showDetail(rendered[+bar.getAttribute('data-cal-idx')]);
        return;
      }

      if (e.target.closest('.cal__detail-close')) closeDetail();
    });

    drawFilters();
    draw();
  }

  /* ---- Reveal on scroll ------------------------------------------------ */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---- Footer year ----------------------------------------------------- */
  function initYear() {
    $$('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---- Boot ------------------------------------------------------------ */
  /* ---- Advent calendar page ---------------------------------------------
     Doors unlock on their own date (the visitor's local date). Opened doors
     are remembered in the visitor's browser. ---------------------------------- */
  function renderAdvent() {
    var host = $('[data-render="advent"]');
    if (!host || typeof ADVENT === 'undefined') return;

    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                  'August', 'September', 'October', 'November', 'December'];
    var KINDS = {
      daily:  { label: 'Daily surprise',   icon: 'gift' },
      event:  { label: 'FC event',         icon: 'star' },
      finale: { label: 'Christmas finale', icon: 'crown' }
    };
    var GLYPHS = {
      gift:  '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
      star:  '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>',
      crown: '<path d="M3 18L2 7l5.5 5L12 4l4.5 8L22 7l-1 11z"/><path d="M3.5 21h17"/>',
      lock:  '<rect x="4.5" y="11" width="15" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>'
    };

    function glyph(name, cls) {
      return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
             'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
             GLYPHS[name] + '</svg>';
    }

    var year  = ADVENT.year;
    var month = ADVENT.month;                       // 1–12
    var name  = MONTHS[month - 1];
    var days  = ADVENT.days.slice().sort(function (a, b) { return a.day - b.day; });
    var byDay = {};
    days.forEach(function (d) { byDay[d.day] = d; });
    var last  = days.length ? days[days.length - 1].day : 0;

    var lockByDate = ADVENT.lockByDate !== false;
    var now     = new Date();
    var nowKey  = now.getFullYear() * 12 + now.getMonth();
    var thisKey = year * 12 + (month - 1);
    // The highest day number that is open right now.
    var openTo  = !lockByDate || nowKey > thisKey ? 99 : nowKey === thisKey ? now.getDate() : 0;
    var today   = nowKey === thisKey ? now.getDate() : 0;
    var pastTo  = nowKey > thisKey ? 99 : today;      // days before this number have already been
    // ADVENT.openThrough = N opens doors 1..N early (for testing).
    var early = (typeof ADVENT.openThrough === 'number' && ADVENT.openThrough > 0) ? Math.min(ADVENT.openThrough, last) : 0;
    var dateOpenTo = openTo;
    if (early > openTo) openTo = early;

    // Opened doors are remembered per browser (localStorage), with a sliding expiry:
    // every visit refreshes the timestamp, and if the visitor stays away longer than
    // ADVENT.rememberDays the memory is wiped and every door starts closed again.
    // (ADVENT.remember: false skips storage entirely, so a refresh closes every door again.)
    var STORE = 'initiative-advent-' + year;
    var persist = ADVENT.remember !== false;
    var keepMs = (Number(ADVENT.rememberDays) > 0 ? Number(ADVENT.rememberDays) : 30) * 86400000;
    var opened = {};
    function save() {
      if (!persist) return;
      try { localStorage.setItem(STORE, JSON.stringify({ v: 2, t: Date.now(), d: opened })); } catch (e) { /* ignore */ }
    }
    if (persist) {
      try {
        var raw = JSON.parse(localStorage.getItem(STORE) || 'null');
        if (raw && raw.v === 2 && raw.d) {
          if (Date.now() - Number(raw.t || 0) <= keepMs) { opened = raw.d; save(); }   // still fresh: keep + refresh the clock
          else { localStorage.removeItem(STORE); }                                     // away too long: forget
        } else if (raw && typeof raw === 'object') {
          opened = raw; save();                                                         // old plain {day:1} format
        }
      } catch (e) { opened = {}; }
    }
    function remember(day) {
      opened[day] = 1;
      save();
    }

    var offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;   // Monday-first
    var selected = 0;

    function doorMarkup(d) {
      var kind   = KINDS[d.kind] || KINDS.daily;
      var locked = d.day > openTo;
      var cls = 'advent__door advent__door--' + (KINDS[d.kind] ? d.kind : 'daily') +
                (locked ? ' is-locked' : '') +
                ((opened[d.day] || d.day < pastTo) && !locked && !d.empty ? ' is-opened' : '') +
                (d.empty ? ' is-empty' : '') +
                (!locked && !d.empty && !opened[d.day] && !(d.day < pastTo) ? ' is-openable' : '') +
                (d.day === today ? ' is-today' : '') +
                (d.day < pastTo ? ' is-past' : '');
      return '<button type="button" class="' + cls + '" data-day="' + d.day + '" style="--d:-' + (Math.random() * 4.5).toFixed(2) + 's" ' +
               'aria-label="' + esc(name + ' ' + d.day + ' — ' + (d.empty ? 'still to be planned' : kind.label) + (locked ? ' (locked)' : '')) + '">' +
               '<span class="advent__num">' + d.day + '</span>' +
               (d.empty ? '<span class="advent__tbd">TBD</span>' : glyph(kind.icon, 'advent__ico')) +
               (d.empty ? '' : '<span class="advent__peek"><em>' + esc(d.emoji || '\uD83C\uDF81') + '</em><small>' + esc(d.title) + '</small></span>') +
             '</button>';
    }

    var emptyCount = days.filter(function (d) { return d.empty; }).length;

    function statusText() {
      var base = statusBase();
      return emptyCount ? base + ' \u00b7 ' + emptyCount + (emptyCount === 1 ? ' door is' : ' doors are') + ' still to be planned (TBD).' : base;
    }

    function statusBase() {
      if (early && early >= last && early > dateOpenTo) return 'Every door is open for testing \u2014 tap any date to see what\u2019s behind it.';
      if (early && early > dateOpenTo && openTo === early) {
        return 'Doors 1 to ' + early + ' are open early \u2014 the rest unlock on their own dates, starting 1 ' + name + '.';
      }
      if (!lockByDate) return 'Every door is open — tap any date to see what\u2019s behind it.';
      if (openTo === 0) {
        var start = new Date(year, month - 1, 1);
        var left  = Math.max(1, Math.ceil((start - now) / 86400000));
        return 'The calendar opens on 1 ' + name + ' — ' + left + (left === 1 ? ' day' : ' days') + ' to go.';
      }
      if (openTo >= last) return 'Every door is open — happy holidays from Initiative!';
      return 'Today is ' + name + ' ' + openTo + ' — doors 1 to ' + openTo + ' are open.';
    }

    host.innerHTML =
      '<div class="advent__head">' +
        '<div>' +
          '<h2 class="advent__month">' + esc(name + ' ' + year) + '</h2>' +
          '<p class="advent__sub">Tap a door to reveal its surprise</p>' +
        '</div>' +
        '<div class="advent__legend">' +
          '<span>' + glyph('gift', 'advent__ico') + 'Daily</span>' +
          '<span>' + glyph('star', 'advent__ico') + 'Event</span>' +
          '<span>' + glyph('crown', 'advent__ico') + 'Finale</span>' +
          (emptyCount ? '<span><b class="advent__tbd advent__tbd--key">TBD</b>To plan</span>' : '') +
        '</div>' +
      '</div>' +
      '<p class="advent__status">' + esc(statusText()) + '</p>' +
      '<div class="advent__body">' +
        '<div class="advent__weekdays" aria-hidden="true">' +
          ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (w) { return '<span>' + w + '</span>'; }).join('') +
        '</div>' +
        '<div class="advent__grid">' +
          new Array(offset + 1).join('<span class="advent__blank"></span>') +
          days.map(doorMarkup).join('') +
        '</div>' +
      '</div>';

    // Doors you can still open take turns giving a little shake — random door,
    // random strength and direction, at random moments.
    (function wiggles() {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      function tick() {
        var ready = $$('.advent__door.is-openable', host);
        if (ready.length) {
          var n = ready.length > 6 ? 2 : 1;
          for (var i = 0; i < n; i++) {
            var el = ready[Math.floor(Math.random() * ready.length)];
            if (el.classList.contains('is-wiggling')) continue;
            el.style.setProperty('--amp', (2 + Math.random() * 4.5).toFixed(1) + 'deg');
            el.style.setProperty('--dir', Math.random() < 0.5 ? '1' : '-1');
            el.style.setProperty('--wd', (0.45 + Math.random() * 0.45).toFixed(2) + 's');
            el.classList.add('is-wiggling');
            el.addEventListener('animationend', function onEnd(ev) {
              if (ev.animationName !== 'advent-wiggle') return;
              ev.currentTarget.classList.remove('is-wiggling');
              ev.currentTarget.removeEventListener('animationend', onEnd);
            });
          }
        }
        setTimeout(tick, 700 + Math.random() * 2600);
      }
      setTimeout(tick, 500 + Math.random() * 1200);
    })();

    // Little burst of sparkles + a pop when a door is opened for the first time.
    var SPARK_COLORS = ['#ffd36b', '#ff6b6b', '#7ee08a', '#9fdcff', '#c58bff', '#fff3c4'];
    function burst(btn) {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      btn.classList.remove('is-popping');
      void btn.offsetWidth;
      btn.classList.add('is-popping');
      var n = 18;
      for (var i = 0; i < n; i++) {
        var s = document.createElement('i');
        s.className = 'advent__spark' + (i % 3 === 0 ? ' advent__spark--star' : '');
        var ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        var dist = 55 + Math.random() * 55;
        s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
        s.style.setProperty('--dy', (Math.sin(ang) * dist - 18).toFixed(0) + 'px');
        s.style.setProperty('--c', SPARK_COLORS[i % SPARK_COLORS.length]);
        s.style.setProperty('--s', (5 + Math.random() * 6).toFixed(1) + 'px');
        btn.appendChild(s);
      }
      setTimeout(function () {
        $$('.advent__spark', btn).forEach(function (el) { el.remove(); });
        btn.classList.remove('is-popping');
      }, 1100);
    }

    function show(day) {
      var d = byDay[day];
      if (!d) return;

      $$('.advent__door', host).forEach(function (b) {
        b.classList.toggle('is-selected', +b.getAttribute('data-day') === day);
      });
      selected = day;
      if (day > openTo) return;

      var fresh = !opened[day] && !(day < pastTo);
      remember(day);
      var btn = $('.advent__door[data-day="' + day + '"]', host);
      if (btn) {
        btn.classList.remove('is-openable');
        btn.classList.add('is-opened');
        if (fresh) burst(btn);
      }
    }

    // The opened gift zooms from its door to the middle of the screen: title on the
    // package, all the text underneath. Click outside, the close button or Esc to put it back.
    var present = (function () {
      var layer = null, card = null, srcBtn = null, closing = false, openedAt = 0;
      var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      function cardHtml(d, day, kind) {
        var ico = d.empty ? '🎁' : (d.emoji || '🎁');
        var title = d.empty ? 'Still to be planned, kupo!' : d.title;
        var text = d.empty
          ? 'We haven’t decided what goes behind this door yet — got an idea? Tell the officers in the Discord!'
          : (d.text || '');
        return '' +
          '<div class="adv-present__ribbon" aria-hidden="true"><i></i></div>' +
          '<button type="button" class="adv-present__close" aria-label="Close">×</button>' +
          '<div class="adv-present__inner">' +
            '<div class="adv-present__emoji" aria-hidden="true">' + esc(ico) + '</div>' +
            '<p class="adv-present__meta">' + esc(name + ' ' + day) + ' · ' + esc(d.empty ? 'To be planned' : kind.label) + '</p>' +
            '<h3 class="adv-present__title">' + esc(title) + '</h3>' +
            '<p class="adv-present__text">' + esc(text) + '</p>' +
            (d.empty ? '' : (d.extras || []).map(function (x) {
              return '<div class="adv-present__extra">' +
                       '<p class="adv-present__meta">Also today</p>' +
                       '<h4>' + (x.emoji ? '<span aria-hidden="true">' + esc(x.emoji) + '</span> ' : '') + esc(x.title) + '</h4>' +
                       '<p>' + esc(x.text || '') + '</p>' +
                     '</div>';
            }).join('')) +
          '</div>' +
          '<div class="adv-present__sparks" aria-hidden="true"></div>';
      }

      function onKey(e) {
        if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); }
        else if (e.key === 'Tab') { e.preventDefault(); var c = layer && $('.adv-present__close', layer); if (c) c.focus(); }
      }

      function sparks() {
        if (reduce || !card) return;
        var box = layer && $('.adv-present__fx', layer);
        if (!box) return;
        var n = 40;
        for (var i = 0; i < n; i++) {
          var s = document.createElement('i');
          s.className = 'advent__spark' + (i % 3 === 0 ? ' advent__spark--star' : '');
          var ang = (Math.PI * 2 * i) / n + Math.random() * 0.3;
          var dist = 170 + Math.random() * 230;
          s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
          s.style.setProperty('--dy', (Math.sin(ang) * dist * 0.8).toFixed(0) + 'px');
          s.style.setProperty('--c', SPARK_COLORS[i % SPARK_COLORS.length]);
          s.style.setProperty('--s', (6 + Math.random() * 7).toFixed(1) + 'px');
          box.appendChild(s);
        }
        setTimeout(function () { box.innerHTML = ''; }, 1300);
      }

      function offset(btn) {           // transform that puts the card exactly over the door
        var a = btn.getBoundingClientRect(), b = card.getBoundingClientRect();
        return 'translate(' + ((a.left + a.width / 2) - (b.left + b.width / 2)).toFixed(1) + 'px,' +
                              ((a.top + a.height / 2) - (b.top + b.height / 2)).toFixed(1) + 'px) scale(' +
                              Math.max(0.08, a.width / b.width).toFixed(3) + ')';
      }

      function open(day, btn, fresh) {
        var d = byDay[day];
        if (!d) return;
        if (layer) { layer.remove(); layer = null; document.removeEventListener('keydown', onKey, true); }
        var kind = KINDS[d.kind] || KINDS.daily;
        srcBtn = btn; closing = false;

        layer = document.createElement('div');
        layer.className = 'adv-present';
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-modal', 'true');
        layer.setAttribute('aria-label', name + ' ' + day + ': ' + (d.empty ? 'still to be planned' : d.title));
        var kcls = (d.empty ? 'tbd' : (KINDS[d.kind] ? d.kind : 'daily'));
        layer.innerHTML = '<div class="adv-present__veil"></div>' +
          '<div class="adv-present__rays" aria-hidden="true"></div>' +
          '<div class="adv-present__card adv-present__card--' + kcls + '">' + cardHtml(d, day, kind) + '</div>' +
          '<div class="adv-gift adv-gift--' + kcls + '" aria-hidden="true">' +
            '<div class="adv-gift__box"></div>' +
            '<div class="adv-gift__lid"><i class="adv-gift__bow"></i></div>' +
            '<div class="adv-gift__glow"></div>' +
          '</div>' +
          '<div class="adv-present__fx" aria-hidden="true"></div>';
        document.body.appendChild(layer);
        document.documentElement.classList.add('adv-present-open');
        card = $('.adv-present__card', layer);

        layer.addEventListener('click', function (e) {
          if (e.target.closest && (e.target.closest('.adv-present__close') || !e.target.closest('.adv-present__card'))) close();
        });
        document.addEventListener('keydown', onKey, true);
        var closeBtn = $('.adv-present__close', layer);
        if (closeBtn) closeBtn.focus({ preventScroll: true });

        openedAt = fresh ? Date.now() : 0;
        if (!fresh) {                                   // seen before: skip the unwrapping, just zoom the card out of its door
          $('.adv-gift', layer).remove();
          $('.adv-present__rays', layer).remove();
        }
        if (!reduce && card.animate && !fresh) {
          var qveil = $('.adv-present__veil', layer);
          qveil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'both' });
          card.animate([{ transform: btn ? offset(btn) : 'scale(.7)', opacity: .5 }, { transform: 'none', opacity: 1 }],
                       { duration: 460, easing: 'cubic-bezier(.2, .9, .25, 1.1)', fill: 'both' });
          $$('.adv-present__inner > *', layer).forEach(function (el, i) {
            el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
                       { duration: 300, delay: 200 + i * 60, easing: 'ease-out', fill: 'both' });
          });
        } else if (!reduce && card.animate) {
          var T_FLY = 640, T_SHAKE = 560, T_OPEN = T_FLY + T_SHAKE;     // the lid comes off at T_OPEN
          var veil = $('.adv-present__veil', layer), rays = $('.adv-present__rays', layer),
              gift = $('.adv-gift', layer), lid = $('.adv-gift__lid', layer), glow = $('.adv-gift__glow', layer);

          veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: 'both' });

          // 1. the wrapped gift flies from its door to the middle of the screen
          var from = 'scale(.3)';
          if (btn) {
            var r = btn.getBoundingClientRect();
            from = 'translate(' + (r.left + r.width / 2 - window.innerWidth / 2).toFixed(1) + 'px,' +
                                  (r.top + r.height / 2 - window.innerHeight / 2).toFixed(1) + 'px) scale(' + Math.max(.15, r.width / 150).toFixed(3) + ') rotate(-14deg)';
          }
          gift.animate([{ transform: from, opacity: .5 }, { transform: 'translateY(-26px) scale(1.12) rotate(5deg)', opacity: 1, offset: .62 }, { transform: 'none', opacity: 1 }],
                       { duration: T_FLY, easing: 'cubic-bezier(.25, .9, .3, 1)', fill: 'both' });
          // 2. it shakes, building up
          gift.animate([
            { rotate: '0deg', scale: 1 }, { rotate: '-7deg', offset: .14 }, { rotate: '7deg', offset: .28 }, { rotate: '-9deg', offset: .43 },
            { rotate: '9deg', offset: .58 }, { rotate: '-5deg', scale: 1.1, offset: .78 }, { rotate: '0deg', scale: 1.2 }
          ], { duration: T_SHAKE, delay: T_FLY, easing: 'linear', fill: 'both' });
          // 3. the lid pops off, light bursts out, sparkles fly
          lid.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(46px, -250px) rotate(48deg)', opacity: 0 }],
                      { duration: 700, delay: T_OPEN, easing: 'cubic-bezier(.15, .8, .3, 1)', fill: 'both' });
          glow.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(2.6)', offset: .3 }, { opacity: 0, transform: 'scale(8)' }],
                       { duration: 900, delay: T_OPEN, easing: 'ease-out', fill: 'both' });
          gift.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: T_OPEN + 80, fill: 'both' });
          rays.animate([{ opacity: 0, transform: 'scale(.25) rotate(0deg)' }, { opacity: .95, offset: .22 }, { opacity: .42, transform: 'scale(1) rotate(60deg)' }],
                       { duration: 3600, delay: T_OPEN - 60, easing: 'ease-out', fill: 'both' });
          setTimeout(sparks, T_OPEN);
          // 4. the card unfolds out of the box, then its contents pop in one by one
          card.animate([{ opacity: 0, transform: 'scale(.2) translateY(70px)' }, { opacity: 1, transform: 'scale(1.05)', offset: .68 }, { opacity: 1, transform: 'none' }],
                       { duration: 720, delay: T_OPEN + 90, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'both' });
          $$('.adv-present__inner > *', layer).forEach(function (el, i) {
            var pop = el.classList.contains('adv-present__emoji');
            el.animate(pop
              ? [{ opacity: 0, transform: 'scale(.15) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.35) rotate(9deg)', offset: .6 }, { opacity: 1, transform: 'none' }]
              : [{ opacity: 0, transform: 'translateY(22px) scale(.96)' }, { opacity: 1, transform: 'none' }],
              { duration: pop ? 640 : 460, delay: T_OPEN + 330 + i * 120, easing: 'cubic-bezier(.2, .9, .3, 1.1)', fill: 'both' });
          });
        }
      }

      function close() {
        if (!layer || closing) return;
        closing = true;
        document.removeEventListener('keydown', onKey, true);
        var el = layer, c = card, btn = srcBtn;
        function done() {
          el.remove();
          if (layer === el) { layer = null; card = null; }
          document.documentElement.classList.remove('adv-present-open');
          if (btn && btn.focus) btn.focus({ preventScroll: true });
          closing = false;
        }
        if (reduce || !c.animate) { done(); return; }
        if (Date.now() - openedAt < 1100) {            // closed while the gift is still on its way: just fade it out
          var f = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'both' });
          f.onfinish = done;
          return;
        }
        var veil = $('.adv-present__veil', el), rays = $('.adv-present__rays', el);
        veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'both' });
        if (rays) rays.animate([{ opacity: .4 }, { opacity: 0 }], { duration: 300, fill: 'both' });
        var a = c.animate([{ transform: 'none', opacity: 1 }, { transform: btn ? offset(btn) : 'scale(.7)', opacity: 0 }],
                          { duration: 360, easing: 'cubic-bezier(.5, 0, .75, 0)', fill: 'both' });
        a.onfinish = done;
      }

      return { open: open, close: close };
    })();

    host.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('.advent__door');
      if (!btn) return;
      var day = +btn.getAttribute('data-day');
      var fresh = !opened[day] && !(day < pastTo) && day <= openTo;
      show(day);
      if (day <= openTo) present.open(day, btn, fresh);
      if (day > openTo) {
        btn.classList.remove('is-shaking');
        void btn.offsetWidth;                // restart the animation
        btn.classList.add('is-shaking');
      }
    });

  }

  /* ---- Advent page: falling snow and sparkles --------------------------- */
  function initAdventSky() {
    var sky = $('.advent-sky');
    if (!sky) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var frag = document.createDocumentFragment();
    for (var i = 0; i < 56; i++) {
      var sparkle = i % 7 === 0;                       // every so often, a gold star-shaped sparkle
      var size = sparkle ? 9 + Math.random() * 8 : 2 + Math.random() * 4;
      var f = document.createElement('span');
      f.className = 'advent-flake' + (sparkle ? ' advent-flake--star' : '');
      f.style.left = (Math.random() * 100).toFixed(1) + '%';
      f.style.width = f.style.height = size.toFixed(1) + 'px';
      f.style.opacity = (0.4 + Math.random() * 0.55).toFixed(2);
      f.style.animationDuration = (9 + Math.random() * 13).toFixed(1) + 's,' + (3 + Math.random() * 3).toFixed(1) + 's';
      f.style.animationDelay = '-' + (Math.random() * 22).toFixed(1) + 's,-' + (Math.random() * 5).toFixed(1) + 's';
      frag.appendChild(f);
    }
    sky.appendChild(frag);
  }

  /* ---- Advent page: countdown to Christmas Eve ------------------------------ */
  function initAdventHero() {
    var el = $('[data-advent="countdown-text"]');
    if (!el || typeof ADVENT === 'undefined' || !ADVENT.days.length) return;

    var last = 0;
    ADVENT.days.forEach(function (d) { if (d.day > last) last = d.day; });

    var now      = new Date();
    var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var opens    = new Date(ADVENT.year, ADVENT.month - 1, 1);
    var finale   = new Date(ADVENT.year, ADVENT.month - 1, last);
    var days     = Math.round((finale - midnight) / 86400000);
    var toOpen   = Math.round((opens - midnight) / 86400000);
    var plural   = function (n) { return n + (n === 1 ? ' day' : ' days'); };

    if (days < 0)        el.textContent = 'Happy holidays from Initiative — see you next Starlight!';
    else if (days === 0) el.textContent = 'Tonight: it\u2019s Christmas Eve!';
    else if (toOpen > 0) el.textContent = 'The doors open in ' + plural(toOpen) + ' · Christmas Eve in ' + plural(days);
    else                 el.textContent = plural(days) + ' until Christmas Eve';
  }

  /* ---- Events page: seasonal "Morbol Month" theme ------------------------
     Active between EVENTS_THEME.from and .to (see data.js). --------------- */
  function initEventsTheme() {
    if (typeof EVENTS_THEME === 'undefined' || document.body.classList.contains('page-advent')) return;

    var t = new Date();
    var iso = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
    var on  = EVENTS_THEME.enabled !== false && iso >= EVENTS_THEME.from && iso <= EVENTS_THEME.to;
    if (!on) return;

    document.body.classList.add('theme-' + EVENTS_THEME.name);

    var bog = document.createElement('div');
    bog.className = 'mb-bog';
    bog.setAttribute('aria-hidden', 'true');
    var spores = document.createElement('div');
    spores.className = 'mb-spores';
    spores.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(spores, document.body.firstChild);
    document.body.insertBefore(bog, document.body.firstChild);

    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 28; i++) {
        var size = 5 + Math.random() * 12;
        var s = document.createElement('span');
        s.className = 'mb-spore';
        s.style.left = (Math.random() * 100).toFixed(1) + '%';
        s.style.width = s.style.height = size.toFixed(1) + 'px';
        s.style.animationDuration = (11 + Math.random() * 12).toFixed(1) + 's,' + (3 + Math.random() * 3).toFixed(1) + 's';
        s.style.animationDelay = '-' + (Math.random() * 22).toFixed(1) + 's,-' + (Math.random() * 5).toFixed(1) + 's';
        frag.appendChild(s);
      }
      spores.appendChild(frag);
    }

    var banner = $('.page-banner') || $('.hero');
    if (banner) {
      var vines = document.createElement('div');
      vines.className = 'mb-vines';
      vines.setAttribute('aria-hidden', 'true');
      banner.insertBefore(vines, banner.firstChild);
    }

    // Per-page retitling: [selector that identifies the page, heading text, calendar heading]
    var pageBanner = $('.page-banner');
    if (pageBanner) {
      var eyebrow = $('.eyebrow', pageBanner), h1 = $('h1', pageBanner), rule = $('.rule', pageBanner);
      var isCal = !!$('[data-render="calendar"]');
      var isRoster = !!$('[data-render="roster"]');
      var isMembers = !!$('[data-render="all-members"]');
      if (eyebrow) eyebrow.textContent = EVENTS_THEME.label || 'Morbol Month';
      if (h1) h1.textContent = isCal ? 'Morbol Events' : isRoster ? 'The Morbol Roster' : isMembers ? 'Morbol Members' : h1.textContent;
      if (isCal && rule && EVENTS_THEME.kicker) {
        var k = document.createElement('p');
        k.className = 'mb-kicker';
        k.textContent = EVENTS_THEME.kicker;
        rule.parentNode.insertBefore(k, rule.nextSibling);
      }
    }

    var hero = $('.hero');
    if (hero) {
      var tag = $('.hero__tag', hero);
      if (tag) tag.textContent = (EVENTS_THEME.label || 'Morbol Month') + ' \u00b7 Light \u00b7 Alpha';
    }

    var calHead = $('[data-render="calendar"]') && $('.section-head h2');
    if (calHead && EVENTS_THEME.calendarTitle) calHead.textContent = EVENTS_THEME.calendarTitle;
  }

  /* ---- Christmas theme (every page except Advent) ----------------------
     See CHRISTMAS_THEME in data.js. Skipped when the Morbol theme is active. */
  function initChristmasTheme() {
    if (typeof CHRISTMAS_THEME === 'undefined') return;
    var body = document.body;
    if (body.classList.contains('page-advent') || body.classList.contains('theme-morbol')) return;

    var t = new Date();
    var iso = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
    var on  = CHRISTMAS_THEME.enabled !== false && iso >= CHRISTMAS_THEME.from && iso <= CHRISTMAS_THEME.to;
    if (!on) return;

    body.classList.add('theme-' + CHRISTMAS_THEME.name);

    // Safety valve for slower machines and browsers: if the page can't hold about
    // 45 frames a second shortly after loading, switch off the fanciest effects
    // (the aurora, comets and half the snow) by adding the class xm-lite.
    (function perfGuard() {
      if (!window.requestAnimationFrame) return;
      var last = 0, frames = 0, spent = 0;
      function step(now) {
        if (last) {
          var dt = now - last;
          if (dt < 250) { frames++; spent += dt; }   // ignore gaps from background tabs
        }
        last = now;
        if (spent >= 2500) {
          if (frames / (spent / 1000) < 45) document.body.classList.add('xm-lite');
          return;
        }
        requestAnimationFrame(step);
      }
      setTimeout(function () { requestAnimationFrame(step); }, 1500);   // let the page settle first
    })();

    var glow = document.createElement('div');
    glow.className = 'xm-glow';
    glow.setAttribute('aria-hidden', 'true');
    var snow = document.createElement('div');
    snow.className = 'xm-snow';
    snow.setAttribute('aria-hidden', 'true');
    body.insertBefore(snow, body.firstChild);
    body.insertBefore(glow, body.firstChild);

    var small = window.innerWidth < 680;
    var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // Night sky: drifting aurora, twinkling stars, a big moon and the odd shooting star.
    var sky = document.createElement('div');
    sky.className = 'xm-sky';
    sky.setAttribute('aria-hidden', 'true');
    var skyHtml = '<div class="xm-aurora"><i></i><i></i><i></i></div><div class="xm-moon"></div>';
    for (var si = 0; si < (small ? 22 : 44); si++) {
      var big = si % 9 === 0;
      skyHtml += '<b class="xm-star' + (big ? ' xm-star--gold' : '') + '" style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' +
                 (Math.random() * 100).toFixed(1) + '%;--s:' + (big ? 9 + Math.random() * 7 : 1.5 + Math.random() * 2.5).toFixed(1) + 'px;--t:' +
                 (1.6 + Math.random() * 3.4).toFixed(1) + 's;--dl:-' + (Math.random() * 5).toFixed(1) + 's"></b>';
    }
    if (!still) {
      for (var ci = 0; ci < 2; ci++) {
        skyHtml += '<u class="xm-comet" style="--y:' + (6 + Math.random() * 38).toFixed(0) + '%;--x:' + (Math.random() * 40).toFixed(0) + '%;--dl:' +
                   (ci * 7 + Math.random() * 4).toFixed(1) + 's;--du:' + (16 + Math.random() * 10).toFixed(1) + 's"></u>';
      }
    }
    sky.innerHTML = skyHtml;
    body.insertBefore(sky, body.firstChild);

    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < (small ? 24 : 52); i++) {
        var glyph = i % 7 === 0;
        var size = glyph ? 10 + Math.random() * 10 : 2.5 + Math.random() * 6.5;
        var f = document.createElement('span');
        f.className = 'xm-flake' + (glyph ? ' xm-flake--glyph' : '') + (!glyph && size > 7 ? ' xm-flake--near' : '');
        if (glyph) { f.textContent = '\u2744'; f.style.fontSize = size.toFixed(1) + 'px'; }
        else f.style.width = f.style.height = size.toFixed(1) + 'px';
        f.style.left = (Math.random() * 100).toFixed(1) + '%';
        f.style.opacity = (0.4 + Math.random() * 0.55).toFixed(2);
        f.style.animationDuration = (7 + Math.random() * 13).toFixed(1) + 's,' + (3 + Math.random() * 4).toFixed(1) + 's' + (glyph ? ',' + (5 + Math.random() * 6).toFixed(1) + 's' : '');
        f.style.animationDelay = '-' + (Math.random() * 18).toFixed(1) + 's,-' + (Math.random() * 6).toFixed(1) + 's' + (glyph ? ',-' + (Math.random() * 6).toFixed(1) + 's' : '');
        frag.appendChild(f);
      }
      snow.appendChild(frag);
    }

    // String lights draped across the top of the banner / hero.
    var banner = $('.page-banner') || $('.hero');
    if (banner) {
      var a = document.createElement('div'); a.className = 'xm-lights xm-lights--a'; a.setAttribute('aria-hidden', 'true');
      var b = document.createElement('div'); b.className = 'xm-lights xm-lights--b'; b.setAttribute('aria-hidden', 'true');
      banner.insertBefore(b, banner.firstChild);
      banner.insertBefore(a, banner.firstChild);

      // Baubles dangling from the string lights, each swinging on its own beat.
      var BAUBLE = ['#d6342f', '#e8c45a', '#4aa3ff', '#c9302c', '#f4f1e8', '#8f6bff', '#2fbf8a'];
      var nb = Math.max(4, Math.round((banner.clientWidth || window.innerWidth) / (small ? 120 : 170)));
      var bh = '<div class="xm-baubles" aria-hidden="true">';
      for (var k = 0; k < nb; k++) {
        bh += '<i class="xm-bauble" style="left:' + (((k + 0.3 + Math.random() * 0.4) / nb) * 100).toFixed(1) + '%;--len:' + (18 + Math.random() * 46).toFixed(0) +
              'px;--c:' + BAUBLE[k % BAUBLE.length] + ';--sw:' + (2.6 + Math.random() * 2.4).toFixed(1) + 's;--dl:-' + (Math.random() * 4).toFixed(1) + 's;--r:' + (5 + Math.random() * 6).toFixed(0) + 'deg"></i>';
      }
      banner.insertAdjacentHTML('afterbegin', bh + '</div>');
    }

    // A little shower of snowflakes and gold stars (used for clicks and for the sleigh).
    function popAt(x, y, n) {
      for (var q = 0; q < n; q++) {
        var p = document.createElement('i');
        p.className = 'xm-pop';
        p.textContent = q % 3 === 0 ? '❄' : '✦';
        var ang = (Math.PI * 2 * q) / n + Math.random() * 0.5, d = 34 + Math.random() * 42;
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        p.style.setProperty('--dx', (Math.cos(ang) * d).toFixed(0) + 'px');
        p.style.setProperty('--dy', (Math.sin(ang) * d - 14).toFixed(0) + 'px');
        p.style.color = q % 3 === 0 ? '#cfe9ff' : (q % 2 ? '#ffd86b' : '#ff7d78');
        document.body.appendChild(p);
        (function (el) { setTimeout(function () { el.remove(); }, 900); })(p);
      }
    }

    if (!still) {
      document.addEventListener('click', function (e) { popAt(e.clientX, e.clientY, 9); });

      // Every now and then a sleigh of little snow sprites sails across the sky. Click it for a greeting.
      var SPRITE = function (cx, cy, hue) {
        return '<g class="xm-sp">' +
          '<g class="xm-sw"><path d="M' + (cx - 6) + ' ' + (cy - 4) + ' L' + (cx - 26) + ' ' + (cy - 20) + ' L' + (cx - 20) + ' ' + (cy - 2) + ' L' + (cx - 28) + ' ' + (cy + 8) + ' Z" fill="#cfeaff" opacity=".85" stroke="#fff" stroke-width="1"/></g>' +
          '<g class="xm-sw"><path d="M' + (cx + 6) + ' ' + (cy - 4) + ' L' + (cx + 26) + ' ' + (cy - 20) + ' L' + (cx + 20) + ' ' + (cy - 2) + ' L' + (cx + 28) + ' ' + (cy + 8) + ' Z" fill="#cfeaff" opacity=".85" stroke="#fff" stroke-width="1"/></g>' +
          '<ellipse cx="' + (cx - 7) + '" cy="' + (cy + 17) + '" rx="6" ry="3.4" fill="#eaf4ff"/><ellipse cx="' + (cx + 7) + '" cy="' + (cy + 17) + '" rx="6" ry="3.4" fill="#eaf4ff"/>' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="url(#xmBody)"/>' +
          '<circle cx="' + (cx - 11) + '" cy="' + (cy + 4) + '" r="4.2" fill="#fff"/><circle cx="' + (cx + 11) + '" cy="' + (cy + 4) + '" r="4.2" fill="#fff"/>' +
          '<path d="M' + (cx - 14) + ' ' + (cy - 7) + ' Q' + cx + ' ' + (cy - 34) + ' ' + (cx + 15) + ' ' + (cy - 9) + ' Z" fill="' + hue + '"/>' +
          '<path d="M' + (cx - 15.5) + ' ' + (cy - 7) + ' Q' + cx + ' ' + (cy - 3) + ' ' + (cx + 16.5) + ' ' + (cy - 8) + '" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
          '<circle cx="' + (cx + 15) + '" cy="' + (cy - 24) + '" r="4.2" fill="#fff"/>' +
          '<circle cx="' + (cx - 5) + '" cy="' + (cy + 2) + '" r="2.1" fill="#26324a"/><circle cx="' + (cx + 5) + '" cy="' + (cy + 2) + '" r="2.1" fill="#26324a"/>' +
          '<circle cx="' + (cx - 4.4) + '" cy="' + (cy + 1.3) + '" r=".7" fill="#fff"/><circle cx="' + (cx + 5.6) + '" cy="' + (cy + 1.3) + '" r=".7" fill="#fff"/>' +
          '<circle cx="' + (cx - 9) + '" cy="' + (cy + 7) + '" r="2.6" fill="#ff9fa0" opacity=".55"/><circle cx="' + (cx + 9) + '" cy="' + (cy + 7) + '" r="2.6" fill="#ff9fa0" opacity=".55"/>' +
          '<path d="M' + (cx - 3) + ' ' + (cy + 7) + ' Q' + cx + ' ' + (cy + 10) + ' ' + (cx + 3) + ' ' + (cy + 7) + '" stroke="#26324a" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
          '</g>';
      };
      var SLEIGH_SVG =
        '<svg viewBox="0 0 360 110" width="100%" aria-hidden="true"><defs><radialGradient id="xmBody" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe2f7"/></radialGradient></defs>' +
          '<path d="M0 101 Q64 110 128 99 Q150 95 152 80" stroke="#e8c45a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<path d="M30 90 L30 100 M100 92 L100 101" stroke="#e8c45a" stroke-width="3"/>' +
          '<path d="M12 56 Q14 88 46 90 L118 90 Q138 90 142 66 L142 50 Q122 60 100 56 L44 56 Q22 56 12 40 Z" fill="#c9302c" stroke="#e8c45a" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M24 70 H128" stroke="#e8c45a" stroke-width="2" opacity=".8"/>' +
          '<rect x="34" y="34" width="26" height="24" rx="3" fill="#2fbf8a"/><path d="M47 34 V58 M34 46 H60" stroke="#fff3c4" stroke-width="3"/>' +
          '<rect x="64" y="24" width="22" height="34" rx="3" fill="#4aa3ff"/><path d="M75 24 V58 M64 40 H86" stroke="#fff3c4" stroke-width="3"/>' +
          '<rect x="90" y="38" width="22" height="20" rx="3" fill="#8f6bff"/><path d="M101 38 V58 M90 48 H112" stroke="#fff3c4" stroke-width="3"/>' +
          '<path d="M142 66 Q175 64 196 66 M142 70 Q205 74 248 70 M142 74 Q250 84 298 70" stroke="#e8c45a" stroke-width="1.6" fill="none" opacity=".9"/>' +
          SPRITE(210, 66, '#d6342f') + SPRITE(262, 70, '#2fbf8a') + SPRITE(314, 66, '#d6342f') +
        '</svg>';

      var flying = false;
      function launchSleigh() {
        if (flying || document.hidden) { scheduleSleigh(8000); return; }
        flying = true;
        var rev = Math.random() < 0.5;
        var du = 17 + Math.random() * 6;
        var el = document.createElement('div');
        el.className = 'xm-sleigh' + (rev ? ' xm-sleigh--rev' : '');
        el.setAttribute('aria-hidden', 'true');
        el.style.setProperty('--y', (12 + Math.random() * 28).toFixed(0) + '%');
        el.style.setProperty('--du', du.toFixed(1) + 's');
        el.innerHTML = '<div class="xm-sleigh__in">' + SLEIGH_SVG + '</div>';
        document.body.appendChild(el);

        var dust = setInterval(function () {
          var r = el.getBoundingClientRect();
          var d = document.createElement('i');
          d.className = 'xm-dust';
          d.textContent = Math.random() < 0.5 ? '✦' : '•';
          d.style.left = (rev ? r.right - 20 : r.left + 20) + 'px';
          d.style.top = (r.top + 44 + Math.random() * 30) + 'px';
          d.style.setProperty('--dx', ((rev ? 1 : -1) * (10 + Math.random() * 20)).toFixed(0) + 'px');
          document.body.appendChild(d);
          setTimeout(function () { d.remove(); }, 1300);
        }, 120);

        var inner = $('.xm-sleigh__in', el);
        inner.addEventListener('click', function (e) {
          e.stopPropagation();
          var r = el.getBoundingClientRect();
          popAt(e.clientX, e.clientY, 18);
          if (!$('.xm-sleigh__say', el)) {
            var say = document.createElement('span');
            say.className = 'xm-sleigh__say';
            say.textContent = ['Merry Starlight!', 'Happy holidays!', 'Gifts for everyone!'][Math.floor(Math.random() * 3)];
            el.appendChild(say);
            setTimeout(function () { say.remove(); }, 2100);
          }
        });

        el.addEventListener('animationend', function (ev) {
          if (ev.target !== el) return;
          clearInterval(dust);
          el.remove();
          flying = false;
          scheduleSleigh();
        });
      }
      function scheduleSleigh(ms) {
        setTimeout(launchSleigh, ms || (45000 + Math.random() * 60000));
      }
      scheduleSleigh(7000);     // the first one shows up a few seconds after the page loads
    }

    var label = CHRISTMAS_THEME.label || 'Starlight Season';
    var pageBanner = $('.page-banner');
    if (pageBanner) {
      var eyebrow = $('.eyebrow', pageBanner);
      if (eyebrow) eyebrow.textContent = label;
    }
    var tag = $('.hero .hero__tag');
    if (tag) tag.textContent = label + ' · Light · Alpha';

    var calHead = $('[data-render="calendar"]') && $('.section-head h2');
    if (calHead && CHRISTMAS_THEME.calendarTitle) calHead.textContent = CHRISTMAS_THEME.calendarTitle;
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initEventsTheme();   // before anything renders, so it can re-label the banner
    initChristmasTheme();
    initFcBindings();
    initLiveFc();
    renderActivities();
    renderRoster();
    renderAllMembers();
    renderMaintenance();
    renderCalendar();
    renderFeaturedEvent();
    initFcBindings();   // re-run so the Discord link in the featured card is wired
    renderSproutNight();
    renderAdvent();
    initAdventSky();
    initAdventHero();
    initYear();
    initReveal();   // last: everything rendered above is now in the DOM
  });
})();
