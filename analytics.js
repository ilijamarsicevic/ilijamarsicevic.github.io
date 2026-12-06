(() => {
  const ID = 'G-8X7VT2N6LW';
  const KEY = 'iliyuh_analytics_consent';
  const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
  let active = false;
  let choice = null;

  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && Date.now() - saved.date < SIX_MONTHS) {
      choice = saved.choice;
    }
  } catch {}

  function startAnalytics() {
    if (active || choice !== 'accepted') return;

    active = true;
    window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    gtag('js', new Date());
    gtag('config', ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement('script');
    script.async = true;
    script.src =
      'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(script);
  }

  function track(name, parameters = {}) {
    if (active && choice === 'accepted') {
      gtag('event', name, parameters);
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    #iy-cookie-banner {
      position: fixed;
      bottom: 20px;
      left: 20px;
      width: min(340px, calc(100vw - 40px));
      box-sizing: border-box;
      padding: 18px;
      background: #fafaf8;
      color: #222;
      border: 1px solid #ccc;
      font-family: Futura, Arial, sans-serif;
      font-size: 12px;
      line-height: 1.5;
      max-height: calc(100dvh - 40px);
      overflow-y: auto;
      z-index: 99999;
    }
    #iy-cookie-banner[hidden],
    #iy-cookie-settings[hidden] {
      display: none !important;
    }
    #iy-cookie-banner button {
      font: inherit;
      color: #222;
      background: transparent;
      border: 1px solid #aaa;
      padding: 8px;
      cursor: pointer;
      flex: 1;
    }
    #iy-cookie-buttons {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }
    #iy-cookie-settings {
      position: fixed;
      bottom: 8px;
      left: 12px;
      border: 1px solid #ccc;
      background: #fafaf8;
      color: #555;
      padding: 4px 7px;
      font-family: Futura, Arial, sans-serif;
      font-size: 10px;
      cursor: pointer;
      z-index: 99998;
    }
    #iy-cookie-banner a {
      color: inherit;
      text-decoration: underline;
    }
    #iy-cookie-banner details {
      margin-top: 10px;
    }
  `;
  document.head.appendChild(style);

  const banner = document.createElement('section');
  banner.id = 'iy-cookie-banner';
  banner.setAttribute('aria-label', 'Analytics consent');

  const settings = document.createElement('button');
  settings.id = 'iy-cookie-settings';
  settings.type = 'button';


  const VIDEO_KEY = 'iliyuh_youtube_consent';
  const videoFrames = [...document.querySelectorAll(
    'iframe[data-iy-youtube-src]'
  )];

  let videoAllowed = false;

  try {
    const saved = JSON.parse(localStorage.getItem(VIDEO_KEY));
    videoAllowed = saved?.choice === true &&
      Date.now() - saved.date < SIX_MONTHS;
  } catch {}

  const pointerStyles = new Map(videoFrames.map(frame => [
    frame, [
      frame.style.getPropertyValue('pointer-events'),
      frame.style.getPropertyPriority('pointer-events')
    ]
  ]));

  function syncVideoFrames() {
    const sr = document.documentElement.lang === 'sr';

    videoFrames.forEach(frame => {
      if (videoAllowed) {
        const [value, priority] = pointerStyles.get(frame);
        frame.style.setProperty('pointer-events', value, priority);

        if (!frame.hasAttribute('src')) {
          frame.src = frame.dataset.iyYoutubeSrc;
          frame.removeAttribute('srcdoc');
        }
      } else {
        frame.removeAttribute('src');
        frame.style.setProperty('pointer-events', 'auto', 'important');

        frame.srcdoc = `<!doctype html>
          <html lang="${sr ? 'sr' : 'en'}">
          <meta name="viewport" content="width=device-width">
          <body style="margin:0;background:${frame.dataset.iyHdPoster
              ? "linear-gradient(rgba(0,0,0,.4),rgba(0,0,0,.4)),url('" +
                frame.dataset.iyHdPoster + "') center/cover no-repeat"
              : "#171717"};color:white;
            display:grid;place-items:center;min-height:100vh;
            font:13px Futura,Arial,sans-serif;text-align:center">
            <div style="padding:20px">
              <p>${sr
                ? 'YouTube može obrađivati podatke pri učitavanju videa.'
                : 'YouTube may process data when videos are loaded.'
              }</p>
              <button style="background:transparent;color:white;
                border:1px solid #aaa;padding:12px;cursor:pointer"
                onclick="parent.postMessage('iliyuh:allow-youtube',
                '${location.origin}')">
                ${sr ? 'dozvoli YouTube video snimke'
                     : 'allow YouTube videos'}
              </button>
            </div>
          </body></html>`;
      }
    });
  }

  function setVideoConsent(allowed) {
    const wasAllowed = videoAllowed;
    videoAllowed = allowed;

    try {
      localStorage.setItem(VIDEO_KEY, JSON.stringify({
        choice: allowed,
        date: Date.now()
      }));
    } catch {}

    if (wasAllowed && !allowed) {
      location.reload();
      return;
    }

    renderBanner();
  }

  window.addEventListener('message', event => {
    if (event.origin === location.origin &&
        event.data === 'iliyuh:allow-youtube' &&
        videoFrames.some(frame =>
          frame.contentWindow === event.source)) {
      setVideoConsent(true);
    }
  });

  function renderBanner() {
    const sr = document.documentElement.lang
      .toLowerCase().startsWith('sr');

    banner.innerHTML = `
      <div>${sr
        ? 'ovaj sajt koristi opcione analitičke kolačiće kako bih razumeo kako posetioci koriste sajt.'
        : 'this website uses optional analytics cookies to help me understand how visitors use the website.'
      }</div>

      <div id="iy-cookie-buttons">
        <button type="button" id="iy-accept">
          ${sr ? 'prihvati' : 'accept'}
        </button>
        <button type="button" id="iy-reject">
          ${sr ? 'odbij' : 'reject'}
        </button>
      </div>


      <div style="margin-top:14px;border-top:1px solid #ccc;padding-top:12px">
        <div>${sr ? 'YouTube video snimci' : 'YouTube videos'}</div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button type="button" id="iy-video-allow"
            aria-pressed="${videoAllowed}">
            ${sr ? 'dozvoli' : 'allow'}${videoAllowed ? ' ✓' : ''}
          </button>
          <button type="button" id="iy-video-block"
            aria-pressed="${!videoAllowed}">
            ${sr ? 'blokiraj' : 'block'}${!videoAllowed ? ' ✓' : ''}
          </button>
        </div>
      </div>

      <details>
        <summary>${sr ? 'privatnost' : 'privacy'}</summary>

        <p>${sr
          ? 'Vlasnik sajta i rukovalac podacima: Ilija Maršićević.'
          : 'Website owner and data controller: Ilija Maršićević.'
        }</p>

        <p>${sr
          ? 'Uz vaš pristanak, Google Analytics prikuplja podatke o posetama, uređajima, približnoj lokaciji, izvorima poseta i interakcijama radi analize posećenosti sajta. Podaci se ne koriste za personalizovano oglašavanje.'
          : 'With your consent, Google Analytics collects visit, device, approximate location, referral and interaction data to understand website usage. This implementation does not use data for personalized advertising.'
        }</p>

        <p>${sr
          ? 'Podaci na nivou korisnika i događaja čuvaju se dva meseca. Zbirni izveštaji mogu se čuvati duže. Analitički kolačići mogu trajati do dve godine.'
          : 'User-level and event-level analytics data is retained for two months. Aggregated reports may remain available longer. Analytics cookies may last up to two years.'
        }</p>

        <p>${sr
          ? 'Sajt pamti jezik i izbor kolačića u lokalnoj memoriji pregledača. Pristanak možete povući u bilo kom trenutku putem podešavanja kolačića.'
          : 'The website stores language and cookie preferences locally in your browser. You can withdraw analytics consent at any time using cookie settings.'
        }</p>

        <p>${sr
          ? 'YouTube video snimci učitavaju se samo uz posebnu dozvolu, koju možete povući u podešavanjima kolačića. Google Analytics, YouTube i GitHub Pages mogu obrađivati podatke, uključujući obradu izvan Evropskog ekonomskog prostora.'
          : 'YouTube videos load only with separate permission, which can be withdrawn in cookie settings. Google Analytics, YouTube and GitHub Pages may process data, including processing outside the European Economic Area.'
        }</p>

        <p>${sr
          ? 'Imate pravo na pristup, ispravku, brisanje, ograničenje obrade, prenosivost i prigovor, kada je primenljivo.'
          : 'You have rights to access, correct, erase, restrict, transfer and object to processing where applicable.'
        }</p>

        <p>
          <a href="https://policies.google.com/privacy"
             target="_blank" rel="noopener noreferrer">
            Google privacy policy
          </a>
        </p>

        <p>
          <a href="https://autoriteitpersoonsgegevens.nl/en"
             target="_blank" rel="noopener noreferrer">
            ${sr ? 'organ za zaštitu podataka' : 'data protection authority'}
          </a>
        </p>

        <p>
          <a href="mailto:marsicevicilija@gmail.com">
            ${sr ? 'kontakt za privatnost' : 'privacy contact'}
          </a>
        </p>
      </details>
    `;

    settings.textContent =
      sr ? 'kolačići' : 'cookie settings';

    banner.querySelector('#iy-accept').onclick =
      () => saveChoice('accepted');

    banner.querySelector('#iy-reject').onclick =
      () => saveChoice('rejected');

    banner.querySelector('#iy-video-allow').onclick =
      () => setVideoConsent(true);

    banner.querySelector('#iy-video-block').onclick =
      () => setVideoConsent(false);

    syncVideoFrames();

  }

  function removeCookies() {
    document.cookie.split(';').forEach(cookie => {
      const name = cookie.split('=')[0].trim();
      if (name === '_ga' || name.startsWith('_ga_')) {
        ['', '; domain=' + location.hostname,
         '; domain=.iliyuh.com'].forEach(domain => {
          document.cookie = name +
            '=; Max-Age=0; path=/' + domain;
        });
      }
    });
  }

  function saveChoice(value) {
    choice = value;

    try {
      localStorage.setItem(KEY, JSON.stringify({
        choice: value,
        date: Date.now()
      }));
    } catch {}

    banner.hidden = true;
    settings.hidden = false;

    if (value === 'accepted') {
      startAnalytics();
    } else {
      window['ga-disable-' + ID] = true;
      removeCookies();
      if (active) location.reload();
    }
  }

  document.body.append(banner, settings);
  renderBanner();

  banner.hidden = choice !== null;
  settings.hidden = choice === null;

  settings.onclick = () => {
    banner.hidden = false;
    settings.hidden = true;
    banner.querySelector('button').focus();
  };

  new MutationObserver(renderBanner).observe(
    document.documentElement,
    { attributes: true, attributeFilter: ['lang'] }
  );

  if (choice === 'accepted') startAnalytics();

  document.addEventListener('click', event => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const project = target.closest('.work-trigger');
    if (project &&
        project.getAttribute('aria-expanded') === 'false') {
      track('project_open', {
        project_name:
          project.querySelector('.work-title')?.dataset.en || ''
      });
    }

    const room = target.closest('.enter-link');
    if (room) {
      track('room_enter', {
        project_name:
          room.getAttribute('href').split('/').pop()
            .replace('.html', '')
      });
    }

    if (target.closest('#contact-open')) {
      track('contact_click');
    }

    if (target.closest('a[href^="mailto:"]') &&
        !target.closest('#iy-cookie-banner')) {
      track('email_click');
    }

    if (target.closest('.secret-link')) {
      track('secret_project_open');
    }

    if (target.closest('#language-switch')) {
      setTimeout(() => {
        track('language_switch', {
          selected_language: document.documentElement.lang
        });
      }, 100);
    }
  }, true);

  document.addEventListener('play', event => {
    if (event.target.tagName === 'AUDIO') {
      track('audio_play', {
        project_page: location.pathname
      });
    }
  }, true);
})();
