(() => {
  const root  = document.querySelector('.section03 .s3-invite');
  if (!root) return;

  const track  = root.querySelector('.inv__track');
  const slides = [...root.querySelectorAll('.inv__slide')];
  if (!track || slides.length === 0) return;

  const prev   = root.querySelector('.inv__prev');
  const next   = root.querySelector('.inv__next');
  const dotsC  = root.querySelector('.inv__dots');

  let i = 0;

  function buildDots(){
    if (!dotsC) return;
    dotsC.innerHTML = '';
    slides.forEach((_, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', () => go(idx));
      dotsC.appendChild(b);
    });
  }
  function paintDots(){
    if (!dotsC) return;
    [...dotsC.children].forEach((b, idx) =>
      b.setAttribute('aria-current', idx === i ? 'true' : 'false')
    );
  }
  function go(n){
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${i * 100}%)`;
    paintDots();
  }

  prev?.addEventListener('click', () => go(i - 1));
  next?.addEventListener('click', () => go(i + 1));

  buildDots();
  go(0);


  let t = setInterval(() => go(i + 1), 4000);
  root.addEventListener('mouseenter', () => (t && clearInterval(t)));
  root.addEventListener('mouseleave', () => (t = setInterval(() => go(i + 1), 4000)));
})();