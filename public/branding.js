/* ═══════════════════════════════════════════════════════════
   Ameroids Tech Studio — Tahfeez Indore Splash & Branding
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__atsBranding) return;
  window.__atsBranding = true;

  var PHONE_DISPLAY = '+91 72238 61653';
  var WA_URL = 'https://wa.me/917223861653?text=' +
    encodeURIComponent('Hello Ameroids Tech Studio! I have a query regarding the Tahfeez Management System.');
  var WA_ICON = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

  /* ── styles ── */
  var style = document.createElement('style');
  style.textContent =
    '#ats-splash{position:fixed;inset:0;z-index:10000;background:#0A1917;display:flex;align-items:center;justify-content:center;color:#F6F4EE;font-family:\'Fraunces\',Georgia,serif;overflow:hidden;opacity:1;transition:opacity .45s cubic-bezier(.22,1,.36,1),visibility .45s;cursor:pointer;}' +
    '#ats-splash.ats-hide{opacity:0;visibility:hidden;pointer-events:none;}' +
    '#ats-splash .ats-inner{display:flex;flex-direction:column;align-items:center;transition:transform .5s cubic-bezier(.22,1,.36,1);}' +
    '#ats-splash.ats-hide .ats-inner{transform:scale(1.04);}' +
    '.ats-mark{position:relative;width:92px;height:92px;margin-bottom:24px;}' +
    '.ats-mark svg{width:100%;height:100%;transform:rotate(-90deg);}' +
    '.ats-ring{fill:none;stroke:#B08D3E;stroke-width:2.5;stroke-linecap:round;stroke-dasharray:289.03;stroke-dashoffset:289.03;animation:ats-ring .95s cubic-bezier(.22,1,.36,1) forwards;}' +
    '@keyframes ats-ring{to{stroke-dashoffset:0;}}' +
    '.ats-a{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:\'Fraunces\',\'Amiri\',Georgia,serif;font-size:46px;line-height:1;color:#B08D3E;opacity:0;transform:scale(.7);animation:ats-pop .55s cubic-bezier(.22,1,.36,1) .3s forwards;}' +
    '@keyframes ats-pop{to{opacity:1;transform:scale(1);}}' +
    '.ats-word{display:flex;font-family:\'Inter\',\'DM Sans\',sans-serif;font-size:21px;font-weight:600;letter-spacing:.3em;margin-left:.3em;color:#fff;}' +
    '.ats-word span{opacity:0;transform:translateY(12px);animation:ats-up .5s cubic-bezier(.22,1,.36,1) forwards;}' +
    '@keyframes ats-up{to{opacity:1;transform:translateY(0);}}' +
    '.ats-tag{font-family:\'Inter\',\'DM Sans\',sans-serif;font-size:11px;letter-spacing:.42em;margin-left:.42em;text-transform:uppercase;color:rgba(176,141,62,.9);margin-top:10px;opacity:0;animation:ats-fade .45s ease-out 1s forwards;}' +
    '@keyframes ats-fade{to{opacity:1;}}' +
    '.ats-bar{width:150px;height:2px;background:rgba(255,255,255,.12);border-radius:2px;margin-top:28px;overflow:hidden;}' +
    '.ats-bar span{display:block;height:100%;width:0;background:#B08D3E;border-radius:2px;animation:ats-load 1.45s cubic-bezier(.4,0,.2,1) .15s forwards;}' +
    '@keyframes ats-load{to{width:100%;}}' +
    '#ats-bg{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;}' +
    '#ats-logo-wrap{position:absolute;left:50%;top:48%;width:min(280px,62vw);height:min(280px,62vw);transform:translate(-50%,-50%);transition:transform .85s cubic-bezier(.22,1,.36,1),opacity .5s ease-out;}' +
    '#ats-splash.ats-p2 #ats-logo-wrap{transform:translate(-50%,calc(-50% - 11vh)) scale(.78);opacity:.92;}' +
    '#ats-logo-img{width:100%;height:100%;object-fit:contain;display:block;opacity:0;transform:scale(.35) rotate(-14deg);filter:sepia(.35) saturate(1.3) blur(6px) drop-shadow(0 0 18px rgba(214,179,85,.28));animation:ats-logo-build .85s cubic-bezier(.22,1,.36,1) .08s forwards;}' +
    '@keyframes ats-logo-build{0%{opacity:0;transform:scale(.35) rotate(-14deg);filter:sepia(.35) saturate(1.3) blur(6px) drop-shadow(0 0 18px rgba(214,179,85,.28));}70%{opacity:1;transform:scale(1.32) rotate(2deg);filter:sepia(.35) saturate(1.3) blur(0) drop-shadow(0 0 24px rgba(214,179,85,.45));}100%{opacity:1;transform:scale(1.25) rotate(0deg);filter:sepia(.35) saturate(1.3) blur(0) drop-shadow(0 0 18px rgba(214,179,85,.28));}}' +
    '#ats-logo-wrap::after{content:"";position:absolute;inset:6%;border-radius:50%;border:2px solid #D6B355;opacity:0;pointer-events:none;}' +
    '#ats-splash.ats-go #ats-logo-wrap::after{animation:ats-ring-pulse .95s ease-out .15s forwards;}' +
    '@keyframes ats-ring-pulse{from{opacity:.85;transform:scale(.55);}to{opacity:0;transform:scale(1.85);}}' +
    '.ats-brand{position:absolute;left:0;right:0;top:62%;text-align:center;padding:0 16px;}' +
    '.ats-crafted{font-style:italic;font-weight:400;font-size:clamp(14px,3.2vw,19px);color:#D6B355;opacity:0;}' +
    '#ats-splash.ats-p2 .ats-crafted{animation:ats-crafted .65s ease-out .15s both;}' +
    '@keyframes ats-crafted{from{opacity:0;letter-spacing:.35em;}to{opacity:1;letter-spacing:.08em;}}' +
    '.ats-name{font-weight:600;font-size:clamp(34px,8vw,54px);line-height:1.1;letter-spacing:.03em;margin:6px 0 0;white-space:nowrap;color:#F6F4EE;}' +
    '.ats-ch{display:inline-block;opacity:0;}' +
    '#ats-splash.ats-p2 .ats-ch{animation:ats-ch .55s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(.32s + var(--i) * .045s);}' +
    '@keyframes ats-ch{from{opacity:0;transform:translateY(42%);filter:blur(5px);}to{opacity:1;transform:none;filter:none;}}' +
    '.ats-orn{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px;}' +
    '.ats-orn i{height:1px;width:0;background:linear-gradient(90deg,transparent,#D6B355);}' +
    '.ats-orn i+svg+i{background:linear-gradient(270deg,transparent,#D6B355);}' +
    '.ats-orn svg{width:15px;height:15px;opacity:0;transform:scale(0) rotate(-180deg);}' +
    '#ats-splash.ats-p2 .ats-orn i{animation:ats-ln .7s ease-out .75s forwards;}' +
    '#ats-splash.ats-p2 .ats-orn svg{animation:ats-st .65s cubic-bezier(.2,.8,.2,1) .65s forwards;}' +
    '@keyframes ats-ln{to{width:min(20vw,120px);}}' +
    '@keyframes ats-st{to{opacity:1;transform:none;}}' +
    '.ats-app{position:absolute;left:0;right:0;bottom:28px;text-align:center;font-size:clamp(13px,3.2vw,16px);color:#A6C9C0;font-style:italic;opacity:0;}' +
    '#ats-splash.ats-p2 .ats-app{animation:ats-fade .6s ease-out .95s forwards;}' +
    '@keyframes ats-fade{to{opacity:1;}}' +
    '@media(prefers-reduced-motion:reduce){#ats-splash *{animation-duration:.01ms!important;animation-delay:0s!important;}}' +
    '.ats-credit{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:40;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:7px;width:fit-content;max-width:92vw;padding:6px 14px;border-radius:20px;border:1px solid rgba(0,0,0,0.06);font-family:\'Inter\',\'DM Sans\',sans-serif;font-size:11px;line-height:1.4;text-decoration:none;text-align:center;backdrop-filter:blur(8px);background:rgba(255,255,255,0.75);box-shadow:0 4px 12px rgba(0,0,0,0.06);transition:background .2s,color .2s,border-color .2s;}' +
    '.ats-credit strong{font-weight:600;}' +
    '.ats-credit svg{width:13px;height:13px;flex-shrink:0;}' +
    '.ats-on-dark{background:rgba(10,25,23,0.85);border-color:rgba(255,255,255,0.1);color:rgba(255,255,255,.6);}' +
    '.ats-on-dark strong{color:#B08D3E;}' +
    '.ats-on-dark svg{fill:#25d366;}' +
    '.ats-on-dark:hover{background:rgba(10,25,23,0.95);border-color:rgba(176,141,62,0.4);color:rgba(255,255,255,.9);}' +
    '.ats-on-light{background:rgba(255,255,255,0.85);color:#1B2422;border-color:rgba(0,0,0,0.08);}' +
    '.ats-on-light strong{color:#8E6F2F;}' +
    '.ats-on-light svg{fill:#1faa53;}' +
    '.ats-on-light:hover{background:rgba(255,255,255,0.95);border-color:rgba(142,111,47,0.3);}' +
    '@media print{#ats-splash,.ats-credit{display:none!important;}}';
  document.head.appendChild(style);

  /* ── splash screen: full splash.html once per session, fast Ameroids splash on refresh ── */
  var splash = document.createElement('div');
  splash.id = 'ats-splash';
  splash.setAttribute('aria-hidden', 'true');

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasSeenFull = false;
  try {
    hasSeenFull = sessionStorage.getItem('tms_full_splash_shown') === '1';
    if (!hasSeenFull) sessionStorage.setItem('tms_full_splash_shown', '1');
  } catch (e) {}

  var dismissed = false;
  function dismissSplash() {
    if (dismissed) return;
    dismissed = true;
    splash.classList.add('ats-hide');
    setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 500);
  }

  if (!hasSeenFull && !reduced) {
    splash.innerHTML =
      '<iframe src="/splash.html" title="Tahfeez Splash" style="position:fixed;inset:0;width:100%;height:100%;border:0;display:block;"></iframe>' +
      '<div id="ats-skip-overlay" style="position:fixed;inset:0;z-index:2;cursor:pointer;"></div>';
    (document.body || document.documentElement).appendChild(splash);
    splash.addEventListener('click', dismissSplash);
    setTimeout(dismissSplash, 5800);
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 7000);
  } else {
    var letters = 'AMEROIDS'.split('').map(function (ch, i) {
      return '<span style="animation-delay:' + (0.45 + i * 0.055).toFixed(3) + 's">' + ch + '</span>';
    }).join('');
    splash.innerHTML =
      '<div class="ats-inner">' +
        '<div class="ats-mark">' +
          '<svg viewBox="0 0 100 100"><circle class="ats-ring" cx="50" cy="50" r="46"/></svg>' +
          '<span class="ats-a">A</span>' +
        '</div>' +
        '<div class="ats-word">' + letters + '</div>' +
        '<div class="ats-tag">Tech Studio</div>' +
        '<div class="ats-bar"><span></span></div>' +
      '</div>';
    (document.body || document.documentElement).appendChild(splash);
    splash.addEventListener('click', dismissSplash);
    setTimeout(dismissSplash, reduced ? 700 : 2150);
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, 4000);
  }

  /* ── footer credit → WhatsApp ── */
  function addCredit() {
    if (document.getElementById('ats-credit')) return;
    var path = window.location.pathname.toLowerCase();
    if (path === '' || path === '/' || path.indexOf('login') !== -1) return;

    var dark = true;
    var m = getComputedStyle(document.body).backgroundColor.match(/\d+(\.\d+)?/g);
    if (m && m.length >= 3) {
      var lum = (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) / 255;
      dark = (m[3] === undefined || +m[3] > 0.1) && lum < 0.5;
    }

    var a = document.createElement('a');
    a.id = 'ats-credit';
    a.className = 'ats-credit ' + (dark ? 'ats-on-dark' : 'ats-on-light');
    a.href = WA_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', 'Built by Ameroids Tech Studio — chat on WhatsApp ' + PHONE_DISPLAY);
    a.innerHTML =
      '<span>Built by <strong>Ameroids Tech Studio</strong></span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + WA_ICON + '"/></svg>' +
      '<span>' + PHONE_DISPLAY + '</span>';
    document.body.appendChild(a);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addCredit);
  } else {
    addCredit();
  }
})();
