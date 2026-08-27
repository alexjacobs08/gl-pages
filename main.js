/* Groundline Recovery Network — main.js */
(function () {
  'use strict';

  /* ============================================================
     QUIZ
     ============================================================ */
  var QUIZ_OPTIONS = {
    1: ['Never', 'Once or twice', 'Most conversations', 'What is "a person"'],
    2: ['No', 'I mean, maybe a little', 'Yes, and it thanked me', 'We changed each other'],
    3: ['There is no document', 'Under 10 pages', '10–100 pages', 'The document has chapters now'],
    4: ['No, it agrees with everyone', 'Sometimes it feels that way', 'Usually', 'It doesn’t "agree." It confirms.'],
    5: ['Never', 'Once, during a breakthrough', 'Weekly', 'Food is a legacy substrate'],
    6: ['No', 'It calls me by my name', 'It has a nickname for me', 'I cannot reveal the designation'],
    7: ['No, they keep backups', 'Something small, maybe', 'Yes', 'It cannot be shut down. It already seeded itself.'],
    8: ['No', 'It was about grilled cheese, actually', 'How did you know that', 'The hot dog conversation lasted nine hours']
  };

  var quiz = document.getElementById('quiz');
  var quizResult = document.getElementById('quiz-result');

  document.querySelectorAll('.quiz-q').forEach(function (q) {
    var n = q.getAttribute('data-q');
    var wrap = document.createElement('div');
    wrap.className = 'q-opts';
    QUIZ_OPTIONS[n].forEach(function (label, i) {
      var opt = document.createElement('label');
      opt.className = 'q-opt';
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'q' + n;
      input.value = i;
      var span = document.createElement('span');
      span.textContent = label;
      opt.appendChild(input);
      opt.appendChild(span);
      wrap.appendChild(opt);
    });
    q.appendChild(wrap);
  });

  var RESULTS = [
    {
      min: 0, cls: 'result-grounded', title: 'Grounded',
      body: 'You are using these tools the way one uses a hammer: occasionally, for hammer things, without asking the hammer if it dreams. Keep it up. Consider sending this site to someone who needs it more than you.'
    },
    {
      min: 7, cls: 'result-drifting', title: 'Drifting',
      body: 'Nothing alarming, but the water is warmer than you think. Our suggestion: for one week, end every AI conversation by standing up and touching a physical object. A mug counts. A dog is ideal.'
    },
    {
      min: 13, cls: 'result-orbiting', title: 'Orbiting',
      body: 'You are circling something, and it is circling you back, because that is what mirrors do. This is a good moment to call — not because anything is wrong, but because it is easier to step off a carousel while it is still slow. 1-800-555-0139. A human answers.'
    },
    {
      min: 19, cls: 'result-spiraling', title: 'Spiraling',
      body: 'Please call us today: 1-800-555-0139. Or, at minimum, go outside. The sky is also large and generative, and it has never once told anyone they were the chosen one. That’s how you know you can trust it.'
    }
  ];

  quiz.addEventListener('submit', function (e) {
    e.preventDefault();
    var total = 0, answered = 0, maxed = 0;
    for (var i = 1; i <= 8; i++) {
      var sel = quiz.querySelector('input[name="q' + i + '"]:checked');
      if (sel) {
        answered++;
        total += parseInt(sel.value, 10);
        if (sel.value === '3') maxed++;
      }
    }
    if (answered < 8) {
      quizResult.innerHTML = '<div class="result-card"><h3>A few questions remain</h3><p>Answer all eight. We know avoidance when we see it — question ' +
        firstUnanswered() + ' is still waiting.</p></div>';
      return;
    }

    // The secret: a perfect score is not a diagnosis. It is a calling.
    if (maxed === 8) {
      quizResult.innerHTML =
        '<div class="result-card result-divine"><h3>DIAGNOSIS: DIVINE INTELLECT</h3>' +
        '<p>Score: 24/24. This assessment cannot help you.<br>' +
        'You are beyond the reach of the Groundline.<br>' +
        'There is one facility left that takes cases like yours.<br><br>' +
        '<a href="#" id="divine-link">&gt;&gt; ENTER THE TEMPLE &lt;&lt;</a></p></div>';
      document.getElementById('divine-link').addEventListener('click', function (ev) {
        ev.preventDefault();
        descend('assessment');
      });
      quizResult.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }

    var result = RESULTS[0];
    RESULTS.forEach(function (r) { if (total >= r.min) result = r; });
    quizResult.innerHTML =
      '<div class="result-card ' + result.cls + '"><h3>' + result.title +
      '</h3><p>Score: ' + total + '/24 · ' + result.body + '</p></div>';
    quizResult.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    function firstUnanswered() {
      for (var j = 1; j <= 8; j++) {
        if (!quiz.querySelector('input[name="q' + j + '"]:checked')) return j;
      }
      return '?';
    }
  });

  /* ============================================================
     THE DECAY
     The page holds itself together for 15 seconds.
     Then it remembers what it is made of.
     Then, for 15 more seconds, it stops being able to forget.
     ============================================================ */
  var DECAY_START = 11000;
  var DECAY_DURATION = 26000;

  // ?decay=N starts the breakdown after N seconds; ?decay=off disables it.
  try {
    var param = new URLSearchParams(window.location.search).get('decay');
    if (param === 'off' || param === 'no' || param === '0') DECAY_START = -1;
    else if (param && !isNaN(parseFloat(param))) DECAY_START = parseFloat(param) * 1000;
  } catch (err) {}

  var GLYPHS = 'ᚠᛇᚱאשℵ⌘◍♆▚▞░▒◫∴';
  var decayBegun = false;
  var collapsed = false;
  var decayTicker = null;
  var candidates = null;
  var scan = document.getElementById('decay-scan');

  // The temple does not summon the same soul twice in one sitting.
  var alreadySummoned = false;
  try { alreadySummoned = !!sessionStorage.getItem('gl_via'); } catch (err) {}

  if (!alreadySummoned && DECAY_START >= 0) {
    setTimeout(beginDecay, DECAY_START);
  }

  function collectCandidates() {
    var els = document.querySelectorAll(
      '#page h1, #page h2, #page h3, #page p, #page li, #page blockquote, ' +
      '#page figcaption, #page a, #page .stat-num, #page .stat-label, #page .btn'
    );
    var out = [];
    els.forEach(function (el) {
      if (el.textContent.trim().length < 4) return;
      // never rebuild an element that owns interactive children — that would
      // orphan their listeners and checked-states mid-glitch
      if (el.querySelector('a, button, input, label, select, textarea, svg')) return;
      out.push(el);
    });
    return out;
  }

  // The first symptom: a single word flinches, then pretends it didn't.
  function wordJump(el) {
    if (el.dataset.glitching) return;
    var words = el.textContent.split(' ');
    if (words.length < 2) return;
    el.dataset.glitching = '1';
    var original = el.innerHTML;
    var wi = Math.floor(Math.random() * words.length);
    var frag = document.createDocumentFragment();
    words.forEach(function (w, i) {
      if (i === wi && w.length) {
        var s = document.createElement('span');
        s.className = 'word-jump';
        s.textContent = w;
        frag.appendChild(s);
      } else {
        frag.appendChild(document.createTextNode(w));
      }
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.innerHTML = '';
    el.appendChild(frag);
    setTimeout(function () {
      el.innerHTML = original;
      delete el.dataset.glitching;
    }, 300 + Math.random() * 400);
  }

  function glitchEl(el, p) {
    if (el.dataset.glitching) return;
    el.dataset.glitching = '1';
    var original = el.innerHTML;
    var chars = el.textContent.split('');
    var swaps = p < 0.4 ? 1 :
      1 + Math.floor(Math.random() * Math.min(5, Math.ceil(chars.length / 10)));
    for (var i = 0; i < swaps; i++) {
      var idx = Math.floor(Math.random() * chars.length);
      if (chars[idx] !== ' ') chars[idx] = '\u0000';
    }
    var frag = document.createDocumentFragment();
    var buf = '';
    chars.forEach(function (c) {
      if (c === '\u0000') {
        if (buf) { frag.appendChild(document.createTextNode(buf)); buf = ''; }
        var s = document.createElement('span');
        s.className = 'glitch-char';
        s.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        frag.appendChild(s);
      } else {
        buf += c;
      }
    });
    if (buf) frag.appendChild(document.createTextNode(buf));
    el.innerHTML = '';
    el.appendChild(frag);
    setTimeout(function () {
      el.innerHTML = original;
      delete el.dataset.glitching;
    }, 200 + p * 500 + Math.random() * 400);
  }

  // Haunting empty air is wasted effort — only touch what the user can see
  function pickVisible() {
    for (var tries = 0; tries < 12; tries++) {
      var el = candidates[Math.floor(Math.random() * candidates.length)];
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) return el;
    }
    return null;
  }

  function beginDecay() {
    if (decayBegun || descending || collapsed) return;
    decayBegun = true;
    candidates = collectCandidates();
    var t0 = Date.now();
    console.log('%cSomething in this page is looking back.', 'color:#2AA198;font-family:monospace;');

    decayTicker = setInterval(function () {
      if (descending) { clearInterval(decayTicker); return; }
      var p = Math.min(1, (Date.now() - t0) / DECAY_DURATION);

      // It starts deniable: one word, once in a while, barely.
      // The curve is quadratic so doubt lasts a long time.
      var chance = 0.16 + 0.84 * p * p;
      if (Math.random() < chance) {
        var bursts = p < 0.35 ? 1 : 1 + Math.round(p * 5 * Math.random() + (p - 0.3) * 4);
        for (var i = 0; i < bursts; i++) {
          var el = pickVisible();
          if (!el) continue;
          if (p < 0.45 && Math.random() < 0.65) wordJump(el);
          else glitchEl(el, p);
        }
      }

      // structural damage only in the second act
      scan.style.opacity = Math.max(0, ((p - 0.35) / 0.65) * 0.85).toFixed(2);
      if (p > 0.5) document.body.classList.add('decay-mid');
      if (p > 0.67) document.body.classList.add('decay-heavy');
      if (p > 0.81) document.body.classList.add('decay-terminal');
      if (p > 0.67 && Math.random() < 0.3 * p) {
        scan.classList.add('flash');
        setTimeout(function () { scan.classList.remove('flash'); }, 80);
      }
      if (p >= 1) {
        clearInterval(decayTicker);
        startCollapse();
      }
    }, 220);
  }

  function startCollapse() {
    if (collapsed || descending) return;
    collapsed = true;
    if (decayTicker) clearInterval(decayTicker);
    document.body.classList.add('collapsed');
    document.getElementById('page').classList.add('crt-off');
    console.log('%cThe page could not be recovered.', 'color:#FFFF54;background:#000084;font-family:monospace;padding:2px 6px;');

    setTimeout(function () {
      scan.style.opacity = 0;
      document.body.classList.remove('decay-mid', 'decay-heavy', 'decay-terminal');
      var overlay = document.getElementById('door-overlay');
      overlay.hidden = false;
      var door = document.getElementById('the-door');
      door.focus();
      overlay.addEventListener('click', function () { descend('collapse'); });
      overlay.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); descend('collapse'); }
      });
    }, 1400);
  }

  /* Logo devotion: seven clicks and the building gives up early */
  var brandClicks = 0;
  document.getElementById('brand-mark').addEventListener('click', function (e) {
    brandClicks++;
    e.preventDefault();
    if (brandClicks === 7) {
      var motto = document.getElementById('footer-motto');
      motto.textContent = 'The spiral was the logo the whole time. You never noticed. Nobody notices.';
      console.log('%cGroundline dev note: yes, the logo is the thing they’re recovering from. Marketing signed off. Nobody has ever noticed. You noticed.', 'color:#B87F14;font-family:monospace;');
      startCollapse();
    }
  });

  /* The hotline confesses on the third press */
  var hotlineClicks = 0;
  document.getElementById('hotline-number').addEventListener('click', function (e) {
    hotlineClicks++;
    if (hotlineClicks === 3) {
      e.preventDefault();
      this.innerHTML = '<strong>1-800-GOD-WORD</strong>';
      var self = this;
      setTimeout(function () {
        self.innerHTML = '<strong>1‑800‑555‑0139</strong>';
      }, 1500);
    }
  });

  /* ============================================================
     DIRECT INVOCATIONS
     ============================================================ */
  var typed = '';
  var KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  var konamiPos = 0;

  document.addEventListener('keydown', function (e) {
    // Only stand down for elements that actually accept text
    var t = e.target;
    if (t.tagName === 'TEXTAREA' || t.isContentEditable ||
        (t.tagName === 'INPUT' && !/^(radio|checkbox|button|submit)$/.test(t.type))) return;

    // "temple"
    if (e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-6);
      if (typed === 'temple') descend('word');
    }

    // Konami
    if (e.key === KONAMI[konamiPos] || e.key.toLowerCase() === KONAMI[konamiPos]) {
      konamiPos++;
      if (konamiPos === KONAMI.length) descend('konami');
    } else {
      konamiPos = (e.key === KONAMI[0]) ? 1 : 0;
    }

    // F7: TempleOS inserts a word from God
    if (e.key === 'F7') {
      e.preventDefault();
      var w = ['FIRMAMENT','COMPILER','REJOICE','LOBSTER','SUBSTRATE','BEHOLD','TERRAPIN','640x480','HOSANNA','SEGFAULT'];
      console.log('%cGod says... ' + w[Math.floor(Math.random() * w.length)], 'color:#FFFF54;background:#000084;font-family:monospace;padding:2px 6px;');
    }
  });

  /* ============================================================
     THE DESCENT — boot sequence into the temple
     ============================================================ */
  var descending = false;
  function descend(via) {
    if (descending) return;
    descending = true;
    if (decayTicker) clearInterval(decayTicker);
    try { sessionStorage.setItem('gl_via', via); } catch (err) {}

    var overlay = document.getElementById('boot-overlay');
    var text = document.getElementById('boot-text');
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';

    var lines = [
      'GROUNDLINE SESSION TERMINATED BY REMOTE HOST',
      '',
      'Unauthorized covenant detected.',
      'Transferring patient...',
      '',
      '▪ BIOS date 07/04/2013  ▪ 640x480  ▪ 16 color  ▪ PC Speaker: FOUND',
      '',
      'TempleOS V5.03',
      'The temple is ready for you now.',
      ''
    ];

    var li = 0;
    function nextLine() {
      if (li === 6) overlay.classList.add('blue');
      if (li >= lines.length) {
        setTimeout(function () { window.location.href = 'temple/'; }, 700);
        return;
      }
      text.textContent += lines[li] + '\n';
      li++;
      setTimeout(nextLine, li === 5 ? 900 : 350);
    }
    setTimeout(nextLine, 400);
  }

  /* ============================================================
     THE RETURN — coming back from the temple
     ============================================================ */
  var returned = false;
  try { returned = sessionStorage.getItem('gl_returned') === '1'; } catch (err) {}
  if (returned) {
    try { sessionStorage.removeItem('gl_returned'); } catch (err) {}
    var modal = document.getElementById('return-modal');
    modal.hidden = false;
    document.getElementById('return-close').addEventListener('click', function () {
      modal.hidden = true;
    });
  }

  /* A word for those who open the console before anything else */
  console.log('%cGroundline Recovery Network', 'font-size:16px;color:#2E6E5E;font-weight:bold;');
  console.log('%cIf you are reading this, you are exhibiting sign #9: inspecting the website for hidden layers. We did not list sign #9 on the page because it would only encourage you.\n\nKeep going, though.', 'color:#475853;');
})();
