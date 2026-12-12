// ===== Audio player =====
(function () {
  var tracks = Array.prototype.slice.call(document.querySelectorAll('#tracks .track'));
  var note = document.getElementById('note');
  var audio = new Audio();
  audio.preload = 'none';
  var current = null;      // the <li> currently loaded
  var PLAY = 'M7 4l13 8-13 8z';
  var PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z';

  function fmt(s) {
    if (!isFinite(s)) return '';
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function setIcon(li, playing) {
    li.querySelector('.ico').setAttribute('d', playing ? PAUSE : PLAY);
    li.querySelector('.play').setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + li.dataset.title);
  }
  function srcFor(li) {
    // plays the clip by default; the full track when there is no clip or "Full track" was pressed
    if (!li.dataset.clip) return li.dataset.full;
    return (li.dataset.useFull === '1' && li.dataset.full) ? li.dataset.full : li.dataset.clip;
  }
  function load(li) {
    if (current && current !== li) {
      setIcon(current, false);
      current.classList.remove('active');
      current.querySelector('.bar i').style.width = '0';
      current.dataset.useFull = '';
      var f = current.querySelector('.full'); if (f) { f.classList.remove('on'); f.textContent = 'Full track'; }
    }
    current = li;
    li.classList.add('active');
    var src = srcFor(li);
    if (audio.getAttribute('data-src') !== src) {
      audio.src = src;
      audio.setAttribute('data-src', src);
    }
  }
  function toggle(li) {
    if (current === li && !audio.paused) { audio.pause(); return; }
    load(li);
    audio.play().catch(function () {
      note.textContent = 'Could not play ' + li.dataset.title + '. Check that the audio file is in the audio folder.';
    });
  }

  tracks.forEach(function (li) {
    // click play button or anywhere on the row
    li.addEventListener('click', function (e) {
      if (e.target.closest('.full') || e.target.closest('.bar')) return;
      toggle(li);
    });
    // click the thin bar to seek
    li.querySelector('.bar').addEventListener('click', function (e) {
      if (current !== li || !audio.duration) return;
      var r = this.getBoundingClientRect();
      audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
    });
    // optional "Full track" button (shows only when data-full is filled in)
    var fullBtn = li.querySelector('.full');
    if (li.dataset.full && li.dataset.clip) {
      fullBtn.hidden = false;
      fullBtn.addEventListener('click', function () {
        var on = li.dataset.useFull !== '1';
        load(li);
        li.dataset.useFull = on ? '1' : '';
        fullBtn.classList.toggle('on', on);
        fullBtn.textContent = on ? 'Clip' : 'Full track';
        audio.src = srcFor(li);
        audio.setAttribute('data-src', srcFor(li));
        audio.play();
      });
    }
    // show clip length
    var probe = new Audio();
    probe.preload = 'metadata';
    probe.src = srcFor(li);
    probe.addEventListener('loadedmetadata', function () {
      li.querySelector('.len').textContent = fmt(probe.duration);
    });
  });

  audio.addEventListener('play', function () {
    setIcon(current, true);
    note.textContent = 'Now playing: ' + current.dataset.title + (!current.dataset.clip || current.dataset.useFull === '1' ? '' : ' (clip)');
  });
  audio.addEventListener('pause', function () { if (current) setIcon(current, false); });
  audio.addEventListener('timeupdate', function () {
    if (current && audio.duration) {
      current.querySelector('.bar i').style.width = (audio.currentTime / audio.duration * 100) + '%';
      current.querySelector('.len').textContent = fmt(audio.duration - audio.currentTime);
    }
  });
  audio.addEventListener('ended', function () {
    var i = tracks.indexOf(current);
    setIcon(current, false);
    current.querySelector('.bar i').style.width = '0';
    if (i < tracks.length - 1) { toggle(tracks[i + 1]); }
    else { note.textContent = 'That\u2019s the last one. Press play to start again.'; }
  });
})();

// ===== Photo lightbox =====
(function () {
  var shots = Array.prototype.slice.call(document.querySelectorAll('#gallery .shot'));
  var box = document.getElementById('lightbox');
  var img = document.getElementById('lb-img');
  var cap = document.getElementById('lb-cap');
  var idx = 0;
  function show(i) {
    idx = (i + shots.length) % shots.length;
    var im = shots[idx].querySelector('img');
    img.src = im.src; img.alt = im.alt; cap.textContent = im.alt;
  }
  shots.forEach(function (b, i) {
    b.addEventListener('click', function () { show(i); box.showModal(); });
  });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  box.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.open) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

// ===== Share button =====
(function () {
  var btn = document.getElementById('share');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var data = { title: document.title, url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(function () {
        btn.textContent = 'Link copied!';
        setTimeout(function () { btn.textContent = 'Share this page'; }, 2000);
      });
    }
  });
})();
