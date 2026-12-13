'use strict';

const tools = [
  { name: 'Felling', icon: 'down', title: 'Jevn felling', result: 'Din oppskrift',
    labels: ['Masker på pinnen', 'Masker du vil felle'], defaults: ['100', '17'] },
  { name: 'Øking', icon: 'up', title: 'Jevn øking', result: 'Din oppskrift',
    labels: ['Masker på pinnen', 'Masker du vil øke'], defaults: ['80', '12'] },
  { name: 'Strikkefasthet', short: 'Fasthet', icon: 'ruler', title: 'Mål og fasthet', result: 'Dine masketall',
    labels: ['Ønsket bredde (cm)', 'Ønsket høyde (cm)', 'Masker per 10 cm', 'Pinner per 10 cm'],
    defaults: ['50', '60', '22', '30'], decimal: true },
  { name: 'Garnmengde', short: 'Garn', icon: 'yarn', title: 'Garnbehov', result: 'Du trenger',
    labels: ['Garn i oppskriften (meter)', 'Meter per nøste', 'Gram per nøste'],
    defaults: ['600', '120', '50'], decimal: true },
  { name: 'Omgangsteller', short: 'Teller', icon: 'counter', title: 'Mitt mål', result: 'Omgangsteller',
    labels: ['Antall omganger'], defaults: ['50'] }
];

const icons = {
  down: '<path d="M-9-9v4l9 8 9-8v-4M0 3v6m-4-4 4 4 4-4"/>',
  up: '<path d="M-9 9V5l9-8 9 8v4M0-3v-6M-13 5l4 4 4-4M5 5l4 4 4-4"/>',
  ruler: '<path d="M-10 4 4-10l6 6-14 14ZM-7 1l2 2m1-5 2 2m1-5 2 2m1-5 2 2"/>',
  yarn: '<circle cx="-1" cy="-1" r="9"/><path d="M-9 3 3-9M-7 6 6-7M-7-7l3 4M0 0l6 5M-3 3l5 4M-1 8C4 7 4 13 11 8"/>',
  counter: '<rect x="-9" y="-7" width="18" height="16" rx="3"/><rect x="-5" y="-3" width="10" height="5" rx="1"/><path d="M-4-10h8M-2 5h4"/>',
  reset: '<path d="M-9-1C-8-12 9-12 9 0S-4 12-8 5M-10-7l1 6 6-1"/>',
  copy: '<rect x="-4" y="-4" width="13" height="14" rx="2"/><path d="M-5 5h-4V-9H4v4"/>',
  check: '<path d="M-7 0l5 5L8-6"/>',
  plus: '<path d="M-7 0H7M0-7V7"/>',
  minus: '<path d="M-7 0H7"/>',
  round: '<path d="M8-4C4-12-9-10-9 0S8 12 9 2M3-4h5v-5"/>',
  flat: '<path d="M-9-4H9L5-8M9 4H-9l4 4"/>',
  play: '<path d="M-6-9 9 0-6 9Z" fill="currentColor" stroke="none"/>',
  info: '<circle r="10"/><path d="M0-1v6M0-5v.2"/>'
};
function icon(key) {
  return `<svg aria-hidden="true" class="icon" viewBox="-12 -12 24 24">${icons[key]}</svg>`;
}

const settings = document.querySelector('#settings');
const result = document.querySelector('#result');
const tabs = document.querySelector('#tabs');
const sweater = '<canvas class="sweater" aria-hidden="true"></canvas>';
const increaseTip = 'Øk ved å strikke i fremre og bakre maskeledd i samme maske.';
const stitches = n => n === 1 ? 'maske' : 'masker';
const reps = n => n + (n === 1 ? ' gang' : ' ganger');
const notice = (title, text) => `<aside><h3>${icon('info')}${title}</h3><p>${text}</p></aside>`;
const progress = (n, max) => `<progress aria-label="Fremdrift" value="${Math.min(n,max)}" max="${max}"></progress>`;
const initial = tool => ({ values: [...tool.defaults], flat: false, guide: false, done: 0 });
const states = tools.map(initial);
let active = 0, count = 0, confirmReset = false, copyText = '', copyTimer;

// Telleren overlever en oppdatering av siden i samme fane.
try {
  const saved = JSON.parse(sessionStorage.getItem('julestrikk-counter'));
  if (Number.isSafeInteger(saved?.count) && saved.count >= 0) count = saved.count;
  if (typeof saved?.goal === 'string') states[4].values[0] = saved.goal;
} catch { /* Lagring kan være blokkert i nettleseren. */ }

tabs.innerHTML = tools.map((t, i) => `
  <button data-tab="${i}" aria-label="${t.name}">${icon(t.icon)}
    ${t.short ? `<span class="full">${t.name}</span><span class="short">${t.short}</span>` : t.name}
  </button>`).join('');
tabs.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) selectTool(Number(button.dataset.tab));
});

function selectTool(index) {
  active = index;
  const tool = tools[index];
  confirmReset = false;
  for (const tab of tabs.children) tab.setAttribute('aria-pressed', Number(tab.dataset.tab) === active);
  const fields = tool.labels.map((name, i) => `
    <div class="field">
      <label for="value-${i}">${name}</label>
      <div class="number">
        <button data-delta="-1" aria-label="Reduser ${name.toLowerCase()}">${icon('minus')}</button>
        <input id="value-${i}" data-index="${i}" inputmode="${tool.decimal ? 'decimal' : 'numeric'}"
          maxlength="${tool.decimal ? 8 : 5}" autocomplete="off" spellcheck="false">
        <button data-delta="1" aria-label="Øk ${name.toLowerCase()}">${icon('plus')}</button>
      </div>
    </div>`).join('');
  let extra = '';
  if (active <= 1) extra = `
    <div class="field">
      <span id="mode-label">Strikkemåte</span>
      <div class="segments" role="group" aria-labelledby="mode-label">
        <button data-mode="round">${icon('round')}Rundt</button>
        <button data-mode="flat">${icon('flat')}Frem og tilbake</button>
      </div>
    </div>
    <button id="guide" class="primary"></button>`;
  if (active === 3) extra = '<p class="hint">Du finner meter og vekt per nøste på garnets magebelte.</p>';
  if (active === 4) extra = `
    <p class="error" role="status"></p>
    ${notice('Hold tellingen', 'Trykk på pluss etter hver omgang. Du kan bruke de andre verktøyene underveis. Telleren husker tallet til du lukker fanen.')}
    <div class="actions" id="reset-counter"></div>`;
  settings.innerHTML = `
    <div class="heading"><h2 id="tool-title">${tool.title}</h2>
      ${active === 4 ? '' : `<button id="reset">${icon('reset')}Nullstill</button>`}
    </div>
    <div class="fields ${tool.decimal ? 'decimal' : ''}">${fields}</div>${extra}`;
  for (const input of settings.querySelectorAll('input')) {
    input.value = states[active].values[input.dataset.index];
  }
  render();
}

function changed(input) {
  const state = states[active];
  if (input) state.values[input.dataset.index] = input.value;
  state.guide = false;
  state.done = 0;
  render();
}

settings.addEventListener('focusin', e => {
  if (e.target.matches('input')) e.target.select();
});
settings.addEventListener('input', e => changed(e.target));
settings.addEventListener('keydown', e => {
  if (!e.target.matches('input')) return;
  if (e.key === 'Enter') e.target.blur();
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    adjust(e.target, e.key === 'ArrowUp' ? 1 : -1);
  }
});
function adjust(input, delta) {
  const value = Knit.adjust(input.value, delta, tools[active].decimal);
  if (value === input.value) return;
  input.value = value;
  changed(input);
}
settings.addEventListener('click', event => {
  const b = event.target.closest('button');
  if (!b) return;
  const state = states[active];
  if (b.dataset.delta) return adjust(b.parentElement.querySelector('input'), Number(b.dataset.delta));
  if (b.dataset.mode) {
    const flat = b.dataset.mode === 'flat';
    if (state.flat !== flat) {
      state.flat = flat;
      changed();
    }
    return;
  }
  switch (b.id) {
    case 'reset':
      states[active] = initial(tools[active]);
      selectTool(active);
      settings.querySelector('#reset').focus({preventScroll:true});
      return;
    case 'guide':
      state.guide = !state.guide;
      if (!state.guide && state.done === state.total) state.done = 0;
      render();
      if (matchMedia('(max-width: 819px)').matches) {
        result.focus({preventScroll:true});
        result.scrollIntoView({block:'nearest'});
      }
      return;
    case 'clear': confirmReset = true; break;
    case 'cancel': confirmReset = false; break;
    case 'yes': count = 0; confirmReset = false; break;
    default: return;
  }
  render();
  settings.querySelector('#reset-counter button').focus({preventScroll:true});
});

function render() {
  const tool = tools[active], state = states[active];
  clearTimeout(copyTimer);
  copyText = '';
  const title = state.guide ? 'Steg for steg' : tool.result;
  let body;
  if (active === 4) body = counter(state);
  else {
    try {
      const values = state.values.map(v => Knit.number(v, tool.decimal));
      body = active < 2 ? pattern(state, ...values) : calculator(state, values);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      body = `<div role="alert">${notice(active < 2 ? 'Sjekk masketallene' : 'Sjekk tallene',error.message)}</div>`;
    }
  }
  if (active < 2) {
    for (const button of settings.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', state.flat === (button.dataset.mode === 'flat'));
    }
    const button = settings.querySelector('#guide');
    button.disabled = !copyText;
    button.innerHTML = state.guide ? icon('flat') + 'Vis hele oppskriften'
      : icon('play') + (state.done ? 'Fortsett steg for steg' : 'Start steg for steg');
  }
  result.innerHTML = `<div class="heading"><h2 id="result-title">${title}</h2>
    ${copyText ? `<button id="copy" aria-live="polite">${icon('copy')}Kopier</button>` : ''}
    ${active === 4 ? sweater : ''}</div>${body}`;
  Art.paintSweater();
}

function summaryBox(n, units, detail) {
  return `<div class="summary" role="status">
    <div><h3><strong>${n}</strong> ${units}</h3><p>${detail}</p></div>${sweater}
  </div>`;
}

function pattern(state, n, k) {
  const inc = active === 1;
  const pat = Knit.pattern(n, k, inc, state.flat);
  state.total = pat.total;
  const detail = Knit.summary(pat, k, inc);
  const unit = inc ? 'masker totalt' : stitches(pat.end) + ' igjen';
  const steps = pat.steps.map(s => ({ ...s, text: Knit.instruction(s, inc) }));
  copyText = [
    `${n} ${stitches(n)} på pinnen • Strikk ${state.flat ? 'frem og tilbake' : 'rundt'}`,
    `${inc ? 'Øk' : 'Fell'} ${k} ${stitches(k)}. ${detail}`,
    ...steps.map((s,i) => `${i+1}. ${s.text} (${reps(s.times)}).`),
    ...(inc ? [increaseTip] : []),
    `${pat.end} ${unit}.`
  ].join('\n');
  const summary = summaryBox(pat.end, unit, detail);
  if (state.guide) return summary + walk(state, steps, inc, pat.end);
  const rows = steps.map((s,i) => `
    <li><span class="badge">${i+1}</span><span>${s.text}</span><b>${reps(s.times)}</b></li>`).join('');
  return summary + `
    <div class="list-title"><h3>Slik strikker du${steps.length>5 ? ' · '+steps.length+' steg' : ''}</h3><b>Antall</b></div>
    <ol tabindex="0" aria-label="Oppskrift" class="${inc ? 'increase' : ''}">${rows}</ol>
    ${inc ? `<p class="tip">${increaseTip}</p>` : ''}`;
}

function walk({done, total}, steps, inc, end) {
  let index = 0, repeat = done;
  while (index < steps.length && repeat >= steps[index].times) repeat -= steps[index++].times;
  const step = steps[index];
  const help = inc ? 'Strikk i fremre og bakre maskeledd i samme maske for å øke.'
    : 'Strikk to masker rett sammen til én maske for å felle.';
  const next = done === total ? 'Begynn på nytt' : done + 1 === total ? 'Fullfør' : 'Ferdig med denne';
  return `<div class="walk" role="status">
    ${progress(done,total)}
    ${step ? `<b>Steg ${index+1} av ${steps.length} · Gjentakelse ${repeat+1} av ${step.times}</b>
      <h3>${step.text}</h3>${step.tail ? '' : `<p>${help}</p>`}`
      : `<h3 class="finished">Ferdig!</h3><p>Du har nå ${end} ${stitches(end)} på pinnen.</p>`}
  </div>
  <div class="actions">
    ${done ? '<button id="back">Tilbake</button>' : ''}
    <button id="next" class="primary">${icon('check')}${next}</button>
  </div>`;
}

function calculator(state, values) {
  const [a,b,c,d] = values;
  let n, units, detail, heading, body, tip;
  if (active === 2) {
    n = Knit.gauge(a,c);
    const rows = Knit.gauge(b,d);
    units = stitches(n);
    detail = `Legg opp til en bredde på ${state.values[0]} cm.`;
    heading = `${rows} ${rows === 1 ? 'pinne' : 'pinner'}`;
    body = `Strikk til arbeidet måler ${state.values[1]} cm. Tallene er rundet av til nærmeste hele maske og pinne, med minst én av hver.`;
    tip = notice('Strikk en prøvelapp','Vask og tørk prøvelappen. Tell masker og pinner midt på lappen over 10 cm. Juster masketallet hvis mønsteret krever det.');
  } else {
    n = Knit.skeins(a,b);
    const extra = n*b - a;
    units = n === 1 ? 'nøste' : 'nøster';
    detail = `Totalt ${Knit.format(n*b)} meter garn.`;
    heading = `${Knit.format(n*c)} gram`;
    body = extra < .005 ? 'Hele nøster gir akkurat den garnmengden som står i oppskriften.'
      : `Med hele nøster får du ${Knit.format(extra)} meter mer enn det som står i oppskriften.`;
    tip = notice('Skal du bytte garn?','Beregningen tar utgangspunkt i samme løpelengde totalt. Sjekk at det nye garnet gir samme strikkefasthet, og beregn litt ekstra til prøvelappen.');
  }
  copyText = `${n} ${units}. ${detail}\n${heading}. ${body}`;
  return summaryBox(n,units,detail) + `<div class="details"><h3>${heading}</h3><p>${body}</p></div>` + tip;
}

function counter(state) {
  let goal, error = '';
  try { goal = Knit.number(state.values[0]); } catch (e) { error = e.message; }
  try { sessionStorage.setItem('julestrikk-counter', JSON.stringify({count, goal:state.values[0]})); } catch {}
  settings.querySelector('.error').textContent = error;
  settings.querySelector('#reset-counter').innerHTML = confirmReset
    ? '<button id="cancel">Avbryt</button><button class="primary" id="yes">Ja, nullstill</button>'
    : `<button id="clear">${icon('reset')}Nullstill telleren</button>`;
  const rest = goal-count;
  return `<div class="counter" role="status">
    <strong>${count}</strong>${count === 1 ? 'omgang' : 'omganger'} strikket
    <div>${goal ? progress(count,goal) + (rest <= 0 ? 'Du har nådd målet!' :
      rest + (rest === 1 ? ' omgang igjen' : ' omganger igjen')) : ''}</div>
  </div>
  <div class="actions">
    <button id="minus">${icon('minus')}Angre</button>
    <button id="plus" class="primary">${icon('plus')}Én omgang</button>
  </div>`;
}

async function copy(button) {
  const text = copyText;
  try {
    await navigator.clipboard.writeText(text);
    button.innerHTML = icon('check') + 'Kopiert';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { button.innerHTML = icon('copy') + 'Kopier'; }, 1700);
  } catch {
    const dialog = document.querySelector('dialog');
    const field = dialog.querySelector('textarea');
    field.value = text;
    dialog.showModal();
    field.focus();
    field.select();
  }
}

result.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const state = states[active];
  switch (button.id) {
    case 'copy': return copy(button);
    case 'next': state.done = state.done === state.total ? 0 : state.done + 1; break;
    case 'back': state.done--; break;
    case 'plus': count++; confirmReset = false; break;
    case 'minus': count = Math.max(0, count-1); confirmReset = false; break;
    default: return;
  }
  render();
  const target = result.querySelector('#' + button.id) || result.querySelector('#next');
  target.focus({preventScroll:true});
});

selectTool(0);
