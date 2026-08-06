/* Booking consent gate — every Studio Ninja link asks for agreement to the
   Terms of Service and Privacy Policy before the booking page opens.
   Links are shown, not reproduced. Consent is asked for on every click. */
(function () {
  var TERMS   = 'https://jepsonmyles.co.za/terms-of-service';
  var PRIVACY = 'https://jepsonmyles.co.za/privacy-policy';
  var MATCH   = /studioninja\.co/i;

  var accent = 'var(--accent, var(--gold, var(--sage, #C6A14C)))';
  var css =
  '.jm-consent{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
    'padding:20px;background:rgba(18,16,13,.62);backdrop-filter:blur(3px);opacity:0;transition:opacity .2s}' +
  '.jm-consent.in{opacity:1}' +
  '.jm-panel{background:var(--cream,#F4F3F0);color:var(--ink,#2E2B26);max-width:430px;width:100%;' +
    'padding:clamp(24px,5vw,34px);border:1px solid rgba(180,174,162,.6);box-shadow:0 30px 70px -30px rgba(18,16,13,.6);' +
    'transform:translateY(8px);transition:transform .2s;font-family:var(--sans,Jost,Arial,sans-serif);' +
    'font-weight:300;line-height:1.6;font-size:15.5px;text-align:left;max-height:90vh;overflow-y:auto}' +
  '.jm-consent.in .jm-panel{transform:none}' +
  '.jm-panel h2{font-family:var(--serif,Georgia,serif);font-weight:500;font-size:1.6rem;line-height:1.15;' +
    'color:var(--char,#22201C);margin:0 0 10px}' +
  '.jm-panel p{margin:0 0 18px;font-size:.92rem;color:var(--ink,#2E2B26)}' +
  '.jm-check{display:flex;gap:11px;align-items:flex-start;cursor:pointer;padding:13px 14px;' +
    'background:var(--cream2,#E9E7E1);border:1px solid rgba(180,174,162,.55)}' +
  '.jm-check input{flex-shrink:0;width:19px;height:19px;margin:1px 0 0;accent-color:' + accent + ';cursor:pointer}' +
  '.jm-check span{font-size:.87rem;line-height:1.5}' +
  '.jm-check a{color:' + accent + ';text-decoration:underline;text-underline-offset:2px}' +
  '.jm-actions{display:flex;gap:10px;margin-top:20px;flex-wrap:wrap}' +
  '.jm-actions button{flex:1 1 auto;padding:13px 18px;font-family:inherit;font-size:.74rem;letter-spacing:.16em;' +
    'text-transform:uppercase;cursor:pointer;border:1px solid var(--char,#22201C);transition:.25s;min-width:120px}' +
  '.jm-cancel{background:transparent;color:var(--char,#22201C)}' +
  '.jm-cancel:hover{background:rgba(180,174,162,.25)}' +
  '.jm-go{background:var(--char,#22201C);color:var(--cream,#F4F3F0)}' +
  '.jm-go:disabled{opacity:.4;cursor:not-allowed}' +
  '.jm-go:not(:disabled):hover{background:' + accent + ';border-color:' + accent + ';color:var(--char,#22201C)}' +
  '@media(max-width:400px){.jm-actions button{flex:1 1 100%}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var overlay, box, go, lastFocus, closeTimer, openedAt = 0;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'jm-consent';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'jm-consent-title');
    overlay.innerHTML =
      '<div class="jm-panel">' +
        '<h2 id="jm-consent-title">Before you book</h2>' +
        '<p>You\'re about to open our booking system to secure your session.</p>' +
        '<label class="jm-check">' +
          '<input type="checkbox">' +
          '<span>I have read and agree to the ' +
            '<a href="' + TERMS + '" target="_blank" rel="noopener">Terms of Service</a> and ' +
            '<a href="' + PRIVACY + '" target="_blank" rel="noopener">Privacy Policy</a>.</span>' +
        '</label>' +
        '<div class="jm-actions">' +
          '<button type="button" class="jm-cancel">Cancel</button>' +
          '<button type="button" class="jm-go" disabled>Continue to Booking</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    box = overlay.querySelector('input');
    go  = overlay.querySelector('.jm-go');

    box.addEventListener('change', function () { go.disabled = !box.checked; });
    // reading the terms shouldn't tick the box on the way past
    overlay.querySelectorAll('.jm-check a').forEach(function (a) {
      a.addEventListener('click', function (e) { e.stopPropagation(); });
    });
    overlay.querySelector('.jm-cancel').addEventListener('click', close);
    // the click that opens the dialog can land on the backdrop underneath it,
    // so ignore backdrop dismissals for a moment after opening
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay && Date.now() - openedAt > 350) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.parentNode && overlay.classList.contains('in')) close();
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

  function open(href) {
    if (!overlay) build();
    clearTimeout(closeTimer);   // a pending close must not hide a freshly opened dialog
    lastFocus = document.activeElement;
    box.checked = false;          // consent is asked for every time
    go.disabled = true;
    go.onclick = function () {
      window.open(href, '_blank', 'noopener');
      close();
    };
    openedAt = Date.now();
    overlay.style.display = 'flex';
    requestAnimationFrame(function () { overlay.classList.add('in'); box.focus(); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !MATCH.test(a.getAttribute('href') || '')) return;
    e.preventDefault();
    open(a.href);
  });
})();
