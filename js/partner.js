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
