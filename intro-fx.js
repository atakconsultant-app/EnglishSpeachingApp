/* トップページのスクロール演出。
 * 紹介ページはページ全体でスクロールする（中の枠ではなく window がスクロールする）。
 * 中身は最初から見えていて、画面に入ったときに「動き」を付けるだけ（intro-fx.css を参照）。
 * 見る人やアドレス（ホスト名）、URL のパラメータによって見た目を変える処理は入れない。 */
(function () {
  var intro = document.getElementById('s-intro');
  if (!intro) return;
  var header = document.querySelector('header');

  // 上に固定したヘッダーの高さ。「4つの仕組み」のカードをヘッダーの下に止めるのに使う
  function setHeaderHeight() {
    if (header) document.documentElement.style.setProperty('--hdr-h', header.offsetHeight + 'px');
  }
  setHeaderHeight();
  window.addEventListener('resize', setHeaderHeight);

  if (!('IntersectionObserver' in window)) return;

  var features = document.getElementById('fx-features');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('fx-ready');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    });
    requestUpdate();
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };

  // 見えている範囲：固定したヘッダーの下から、画面の下まで
  function viewRect() {
    var top = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
    return { top: top, height: Math.max(1, window.innerHeight - top) };
  }

  function updateFeatures(view) {
    if (!features) return;
    var cards = features.querySelectorAll('.feature-card');
    var focusLine = view.top + view.height * 0.6;
    var focus = null;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      var shrink = 0;
      if (i < cards.length - 1 && !reduceMotion) {
        var next = cards[i + 1].getBoundingClientRect();
        shrink = clamp((r.bottom - next.top) / r.height);
      }
      cards[i].style.setProperty('--shrink', shrink.toFixed(3));
      if (r.top < focusLine && r.bottom > view.top) focus = cards[i];
    }
    cards.forEach(function (card) { card.classList.toggle('is-focus', card === focus); });
    if (focus) focus.classList.add('was-focus');
  }

  var ticking = false;
  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (!intro.classList.contains('active')) return;
      setHeaderHeight();
      updateFeatures(viewRect());
    });
  }

  intro.querySelectorAll('[data-reveal]').forEach(function (el) { observer.observe(el); });
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  requestUpdate();
})();
