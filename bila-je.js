// v44: room-specific YouTube players, with the same discreet controls as doux.
(() => {
  const films = [...document.querySelectorAll('.bila-film')];
  if (!films.length) return;
  let apiPromise;
  function api() {
    if (window.YT && typeof window.YT.Player === 'function') return Promise.resolve(window.YT);
    if (!apiPromise) apiPromise = new Promise((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (typeof previous === 'function') previous(); resolve(window.YT); };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => reject(new Error('YouTube API unavailable'));
      document.head.appendChild(script);
    });
    return apiPromise;
  }
  const active = [];
  function label(button, en, sr) {
    const span = button.querySelector('span');
    span.dataset.en = en; span.dataset.sr = sr;
    span.textContent = document.documentElement.lang === 'sr' ? sr : en;
  }
  films.forEach(film => {
    const play = film.querySelector('.bila-play');
    const sound = film.querySelector('.bila-sound');
    const holder = film.querySelector('.bila-frame');
    let player, ready = false, started = false, playing = false, audible = false;
    let startMuted = true;
    function updatePlay(value) {
      playing = value; label(play, value ? 'pause' : 'play', value ? 'pauza' : 'pusti');
      play.setAttribute('aria-pressed', String(value)); play.setAttribute('aria-label', value ? 'pause video' : 'play video');
    }
    function updateSound(value) {
      audible = value; label(sound, value ? 'sound off' : 'sound on', value ? 'isključi zvuk' : 'uključi zvuk');
      sound.setAttribute('aria-pressed', String(value));
    }
    function stopOthers() { active.forEach(other => { if (other !== stop) other(); }); }
    function stop() { if (ready && player) player.pauseVideo(); }
    active.push(stop);
    function start(muted) {
      if (started) return;
      started = true; startMuted = muted; stopOthers();
      play.disabled = true; label(play,'loading…','učitavanje…');
      const frame = document.createElement('iframe');
      const params = new URLSearchParams({autoplay:'1',mute:muted?'1':'0',enablejsapi:'1',controls:'0',playsinline:'1',rel:'0',start:film.dataset.start});
      if (location.protocol === 'http:' || location.protocol === 'https:') params.set('origin',location.origin);
      frame.src = 'https://www.youtube-nocookie.com/embed/' + film.dataset.video + '?' + params;
      frame.title = film.getAttribute('aria-label');
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      holder.appendChild(frame);
      api().then(YT => {
        player = new YT.Player(frame,{events:{
          onReady(event) {
            ready = true; film.classList.add('is-loaded'); play.disabled = false; sound.hidden = false;
            if (startMuted) event.target.mute(); else event.target.unMute();
            updateSound(!event.target.isMuted()); updatePlay(false);
            event.target.playVideo();
          },
          onStateChange(event) {
            if (event.data === YT.PlayerState.PLAYING) { stopOthers(); updatePlay(true); updateSound(!event.target.isMuted()); }
            else if ([YT.PlayerState.PAUSED,YT.PlayerState.ENDED,YT.PlayerState.CUED].includes(event.data)) updatePlay(false);
          },
          onAutoplayBlocked() { updatePlay(false); },
          onError() { play.disabled = false; updatePlay(false); film.classList.remove('is-loaded'); }
        }});
      }).catch(() => { play.disabled = false; started = false; holder.replaceChildren(); updatePlay(false); });
    }
    play.addEventListener('click', () => {
      if (!started) { start(false); return; }
      if (!ready) return;
      if (playing) player.pauseVideo(); else { stopOthers(); player.playVideo(); }
    });
    sound.addEventListener('click', () => {
      if (!ready) return;
      if (audible) player.mute(); else { stopOthers(); player.unMute(); player.setVolume(100); player.playVideo(); }
      updateSound(!player.isMuted());
    });
    if (film.dataset.autoplay === 'true') start(true);
  });
})();
