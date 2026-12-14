// Injecté par scripts/screenshots.sh dans la page de test : charge le PDF synthétique et cadre la vue.
const shot = new URLSearchParams(location.search).get('shot');
const buffer = await fetch('/_fixture.pdf').then((response) => response.arrayBuffer());
const input = document.querySelector('input[type=file]');
const transfer = new DataTransfer();
transfer.items.add(new File([buffer], 'fixture.pdf', { type: 'application/pdf' }));
input.files = transfer.files;
input.dispatchEvent(new Event('change', { bubbles: true }));

const wait = setInterval(() => {
  const view = document.querySelector('.payslip');
  if (!view) return;
  clearInterval(wait);
  document.querySelector('.intro').style.display = 'none';
  if (shot === '2') {
    view.querySelector('details').open = true;
    const top = view.querySelector('.section-title').getBoundingClientRect().top - 24;
    document.body.style.marginTop = `-${top}px`;
    document.documentElement.style.overflow = 'hidden';
  }
}, 50);
