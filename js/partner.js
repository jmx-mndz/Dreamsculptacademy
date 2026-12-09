/* DreamSculpt · 2027 training calendar */
{
  const CAL = [
    ['January',   [['Jan 15', 'Endolift® Zoom masterclass', 'endolift']]],
    ['February',  [['Feb 12', 'Non-surgical BBL Zoom masterclass', 'bbl'], ['Feb 26', 'Houston hands-on training', 'houston']]],
    ['March',     [['Mar 12', 'Endolift® Zoom masterclass', 'endolift']]],
    ['April',     [['Apr 9',  'Non-surgical BBL Zoom masterclass', 'bbl'], ['Apr 23', 'Houston hands-on training', 'houston']]],
    ['May',       [['May 7',  'Endolift® Zoom masterclass', 'endolift']]],
    ['June',      [['Jun 4',  'Non-surgical BBL Zoom masterclass', 'bbl'], ['Jun 25', 'Houston hands-on training', 'houston']]],
    ['July',      [['Jul 2',  'Endolift® Zoom masterclass', 'endolift']]],
    ['August',    [['Aug 13', 'Non-surgical BBL Zoom masterclass', 'bbl'], ['Aug 27', 'Houston hands-on training', 'houston']]],
    ['September', [['Sep 10', 'Endolift® Zoom masterclass', 'endolift']]],
    ['October',   [['Oct 8',  'Non-surgical BBL Zoom masterclass', 'bbl'], ['Oct 29', 'Houston hands-on training', 'houston']]],
    ['November',  [['Nov 5',  'Endolift® Zoom masterclass', 'endolift']]],
    ['December',  [['Dec 3',  'Non-surgical BBL Zoom masterclass', 'bbl'], ['Dec 10', 'Houston hands-on training', 'houston']]]
  ];
  const cal = document.querySelector('.cal');
  const chips = [...document.querySelectorAll('.chip')];
  const render = (f) => {
    cal.innerHTML = CAL.map(([m, evs]) => {
      const show = evs.filter(e => f === 'all' || e[2] === f);
      return `<article class="month${show.length ? '' : ' dim'}"><h3>${m}</h3>${
        (show.length ? show : evs).map(([d, w, k]) => `<div class="ev ${k}"><span class="ev-date">Fri ${d}</span><span class="ev-what">${w}</span>${k === 'houston' ? '<span class="ev-tag">In person · Houston, TX</span>' : '<span class="ev-tag">1–4 PM ET · live on Zoom</span>'}</div>`).join('')
      }</article>`;
    }).join('');
  };
  if (cal) {
    render('all');
    chips.forEach(c => c.addEventListener('click', () => {
      chips.forEach(x => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
      render(c.dataset.f);
    }));
  }
}


/* DreamSculpt · next live session + countdown (Academy home) */
{
  const card = document.querySelector('.next-card');
  if (card) {
    const SESSIONS = [
      ['2027-01-15', 'Endolift® Zoom Masterclass', 'zoom'], ['2027-02-12', 'Non-Surgical BBL Zoom Masterclass', 'zoom'],
      ['2027-02-26', 'Houston Hands-On Training', 'houston'], ['2027-03-12', 'Endolift® Zoom Masterclass', 'zoom'],
      ['2027-04-09', 'Non-Surgical BBL Zoom Masterclass', 'zoom'], ['2027-04-23', 'Houston Hands-On Training', 'houston'],
      ['2027-05-07', 'Endolift® Zoom Masterclass', 'zoom'], ['2027-06-04', 'Non-Surgical BBL Zoom Masterclass', 'zoom'],
      ['2027-06-25', 'Houston Hands-On Training', 'houston'], ['2027-07-02', 'Endolift® Zoom Masterclass', 'zoom'],
      ['2027-08-13', 'Non-Surgical BBL Zoom Masterclass', 'zoom'], ['2027-08-27', 'Houston Hands-On Training', 'houston'],
      ['2027-09-10', 'Endolift® Zoom Masterclass', 'zoom'], ['2027-10-08', 'Non-Surgical BBL Zoom Masterclass', 'zoom'],
      ['2027-10-29', 'Houston Hands-On Training', 'houston'], ['2027-11-05', 'Endolift® Zoom Masterclass', 'zoom'],
      ['2027-12-03', 'Non-Surgical BBL Zoom Masterclass', 'zoom'], ['2027-12-10', 'Houston Hands-On Training', 'houston']
    ];
    /* 1 PM Eastern: UTC-5 in winter, UTC-4 from Mar 14 to Nov 7, 2027 */
    const start = (iso) => {
      const [y, m, d] = iso.split('-').map(Number);
      const dst = iso >= '2027-03-14' && iso < '2027-11-07';
      return new Date(Date.UTC(y, m - 1, d, dst ? 17 : 18, 0));
    };
    const now = new Date();
    const next = SESSIONS.find(s => start(s[0]) > now);
    const $ = s => card.querySelector(s);
    if (next) {
      const dt = start(next[0]);
      $('.next-title').textContent = next[1];
      $('.next-date').textContent = dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });
      $('.next-meta').textContent = next[2] === 'zoom' ? '1:00–4:00 PM ET · Live on Zoom · Up to 30 seats' : 'In person · Houston, Texas · Hours shared at enrollment';
      const tick = () => {
        let ms = Math.max(0, dt - new Date());
        const d = Math.floor(ms / 864e5); ms -= d * 864e5;
        const h = Math.floor(ms / 36e5); ms -= h * 36e5;
        const m = Math.floor(ms / 6e4);
        $('[data-cd=d]').textContent = d; $('[data-cd=h]').textContent = String(h).padStart(2, '0'); $('[data-cd=m]').textContent = String(m).padStart(2, '0');
      };
      tick(); setInterval(tick, 30000);
    } else {
      $('.next-title').textContent = '2028 dates coming soon';
      $('.next-date').textContent = 'Join the list to hear first';
      $('.countdown').hidden = true;
    }
  }
}
