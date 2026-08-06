/* Floating FAQ — one button, one panel, shared across every page.
   Sits bottom-left so it never collides with the music toggle (bottom-right)
   or the sticky WhatsApp bar on phones. */
(function () {
  var ITEMS = [
    ['What is the booking fee?',
     'A booking fee of <b>R900</b> secures your session. It is not an extra charge &mdash; it forms part of your total.'],
    ['Is the booking fee refundable?',
     'No. The booking fee is non-refundable. It holds your date and covers the preparation that begins the moment you book.'],
    ['Can I move my session?',
     'Yes, though a reschedule fee applies. Your date is held exclusively for you, so moving it has a cost on our side.'],
    ['How long until I get my photos?',
     'The turnaround time we quote is an <b>estimate</b>, not a guarantee. December is our busiest month and we would rather be honest about that than promise a date we cannot hold.'],
    ['When is the best time to book?',
     'The earliest date that suits you, while bookings are still open. Early sessions have the widest choice of dates and times, and the calendar only narrows from there.']
  ];

  var accent = 'var(--accent, var(--gold, var(--sage, #C6A14C)))';
  var css =
  '#jm-faq-btn{position:fixed;left:22px;bottom:22px;z-index:70;display:flex;align-items:center;gap:9px;' +
    'background:var(--cream,#F4F3F0);color:var(--char,#22201C);border:1px solid rgba(120,112,98,.45);cursor:pointer;' +
    'padding:10px 17px;font-family:var(--sans,Jost,Arial,sans-serif);font-size:.7rem;letter-spacing:.22em;' +
    'text-transform:uppercase;transition:.3s;box-shadow:0 14px 34px -18px rgba(30,27,23,.6)}' +
  '#jm-faq-btn:hover{background:var(--char,#22201C);color:var(--cream,#F4F3F0);border-color:var(--char,#22201C)}' +
  '#jm-faq-btn .q{font-family:var(--serif,Georgia,serif);font-size:1rem;font-style:italic;line-height:1;' +
    'text-transform:none;letter-spacing:0}' +
  '@media(max-width:760px){#jm-faq-btn{left:14px;bottom:calc(74px + env(safe-area-inset-bottom));' +
    'padding:9px 13px;font-size:.62rem;letter-spacing:.16em;gap:7px}}' +

  '.jm-faq{position:fixed;inset:0;z-index:9998;display:flex;align-items:center;justify-content:center;padding:20px;' +
    'background:rgba(18,16,13,.62);backdrop-filter:blur(3px);opacity:0;transition:opacity .2s}' +
  '.jm-faq.in{opacity:1}' +
  '.jm-faq-panel{background:var(--cream,#F4F3F0);color:var(--ink,#2E2B26);max-width:520px;width:100%;' +
    'max-height:85vh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:clamp(24px,5vw,36px);' +
    'border:1px solid rgba(180,174,162,.6);box-shadow:0 30px 70px -30px rgba(18,16,13,.6);' +
    'font-family:var(--sans,Jost,Arial,sans-serif);font-weight:300;line-height:1.6;font-size:15.5px;' +
    'transform:translateY(8px);transition:transform .2s;text-align:left}' +
  '.jm-faq.in .jm-faq-panel{transform:none}' +
  '.jm-faq-panel h2{font-family:var(--serif,Georgia,serif);font-weight:500;font-size:1.7rem;line-height:1.15;' +
    'color:var(--char,#22201C);margin:0 0 4px}' +
  '.jm-faq-panel .kick{font-size:.62rem;letter-spacing:.3em;text-transform:uppercase;color:' + accent + ';margin-bottom:20px}' +
  '.jm-faq-item{border-top:1px solid rgba(180,174,162,.5);padding:15px 0}' +
  '.jm-faq-item:last-of-type{border-bottom:1px solid rgba(180,174,162,.5)}' +
  '.jm-faq-item h3{font-family:var(--serif,Georgia,serif);font-weight:600;font-size:1.12rem;' +
    'color:var(--char,#22201C);margin:0 0 5px;line-height:1.25}' +
  '.jm-faq-item p{margin:0;font-size:.9rem;color:var(--ink,#2E2B26)}' +
  '.jm-faq-close{margin-top:22px;width:100%;padding:13px 18px;font-family:inherit;font-size:.74rem;' +
    'letter-spacing:.16em;text-transform:uppercase;cursor:pointer;background:var(--char,#22201C);' +
    'color:var(--cream,#F4F3F0);border:1px solid var(--char,#22201C);transition:.25s}' +
  '.jm-faq-close:hover{background:' + accent + ';border-color:' + accent + ';color:var(--char,#22201C)}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'jm-faq-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Frequently asked questions');
  btn.innerHTML = '<span class="q">?</span><span>FAQ</span>';
  document.body.appendChild(btn);

  var overlay, lastFocus, closeTimer, openedAt = 0;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'jm-faq';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'jm-faq-title');
    var rows = ITEMS.map(function (i) {
      return '<div class="jm-faq-item"><h3>' + i[0] + '</h3><p>' + i[1] + '</p></div>';
    }).join('');
    overlay.innerHTML =
      '<div class="jm-faq-panel">' +
        '<div class="kick">Good to know</div>' +
        '<h2 id="jm-faq-title">Before you book</h2>' +
        rows +
        '<button type="button" class="jm-faq-close">Close</button>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.jm-faq-close').addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay && Date.now() - openedAt > 350) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('in')) close();
    });
  }

  function close() {
    overlay.classList.remove('in');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      overlay.style.display = 'none';
      if (lastFocus) { try { lastFocus.focus(); } catch (e) {} }
    }, 200);
  }

  btn.addEventListener('click', function () {
    if (!overlay) build();
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    openedAt = Date.now();
    overlay.style.display = 'flex';
    requestAnimationFrame(function () {
      overlay.classList.add('in');
      overlay.querySelector('.jm-faq-close').focus();
    });
  });
})();
