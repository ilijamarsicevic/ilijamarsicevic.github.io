(() => {
  const style = document.createElement('style');

  style.textContent = `
    .iy-hd-poster {
      all: unset;
      position: absolute;
      box-sizing: border-box;
      display: block;
      overflow: hidden;
      background: #111;
      cursor: pointer;
      z-index: 4;
    }

    .iy-hd-poster[hidden] {
      display: none !important;
    }

    .iy-hd-poster img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .iy-hd-poster span {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 32px;
      color: white;
      text-shadow: 0 2px 12px #000;
    }

    .iy-hd-poster:focus-visible {
      outline: 2px solid white;
      outline-offset: -3px;
    }
  `;

  document.head.appendChild(style);

  document.querySelectorAll(
    'iframe[data-iy-hd-poster]'
  ).forEach(frame => {

    const url = new URL(frame.dataset.iyYoutubeSrc);

    // Keep existing autoplay films untouched.
    if (url.searchParams.get('autoplay') === '1') return;

    const container = frame.parentElement;

    if (getComputedStyle(container).position === 'static') {
      container.style.position = 'relative';
    }

    const poster = document.createElement('button');
    poster.type = 'button';
    poster.className = 'iy-hd-poster';
    poster.setAttribute(
      'aria-label', 'Play ' + (frame.title || 'video')
    );

    poster.innerHTML = `
      <img src="${frame.dataset.iyHdPoster}" alt="">
      <span aria-hidden="true">▶</span>
    `;

    container.appendChild(poster);

    let played = false;

    function sync() {
      poster.hidden = played ||
        !frame.hasAttribute('src') ||
        frame.hasAttribute('srcdoc');

      poster.style.left = frame.offsetLeft + 'px';
      poster.style.top = frame.offsetTop + 'px';
      poster.style.width = frame.offsetWidth + 'px';
      poster.style.height = frame.offsetHeight + 'px';
    }

    poster.addEventListener('click', () => {
      if (poster.hidden) return;
      played = true;
      poster.hidden = true;

      url.searchParams.set('autoplay', '1');
      frame.src = url.href;
    });

    new MutationObserver(sync).observe(frame, {
      attributes: true,
      attributeFilter: ['src', 'srcdoc']
    });

    const resize = new ResizeObserver(sync);
    resize.observe(frame);
    resize.observe(container);

    sync();
  });
})();
