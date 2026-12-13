'use strict';

const Knit = (() => {
  function number(value, decimal = false) {
    const text = value.trim().replace(',', '.');
    const n = Number(text);
    if (decimal) {
      if (!/^(?:\d+\.?\d*|\.\d+)$/.test(text) || n < 0.01 || n > 99999)
        throw new RangeError('Bruk tall fra 0,01 til 99 999.');
    } else if (!/^\d+$/.test(text) || n < 1 || n > 9999) {
      throw new RangeError('Skriv inn et helt tall fra 1 til 9999.');
    }
    return n;
  }

  function format(n) {
    return Number(n.toFixed(2)).toString().replace('.', ',');
  }

  function adjust(value, delta, decimal) {
    let n = 0;
    try { n = number(value, decimal); } catch { /* Start på 1 ved ugyldig verdi. */ }
    const min = Number.isInteger(n) ? 1 : 0.01;
    return format(Math.min(decimal ? 99999 : 9999, Math.max(min, n + delta)));
  }

  function pattern(n, count, increase, flat) {
    const used = increase ? 1 : 2;
    if (count * used > n) {
      throw new RangeError(increase
        ? 'Du kan øke én gang i hver maske. Velg færre økinger.'
        : 'Hver felling trenger to masker. Du kan felle høyst halvparten på én pinne.');
    }
    const free = n - used * count;
    const steps = [];
    let done = 0, min = Infinity, max = 0;
    // Rund av posisjonen på pinnen, slik at avrundingsfeil ikke hoper seg opp.
    // Ved strikking frem og tilbake fordeles én avstand på de to kantene.
    for (let i = 1; i <= count; i++) {
      const position = Math.floor((free * (2 * i - Number(flat)) + count) / (2 * count));
      const plain = position - done;
      done = position;
      if (!flat || i !== 1) {
        min = Math.min(min, plain);
        max = Math.max(max, plain);
      }
      const last = steps[steps.length - 1];
      if (last?.plain === plain) last.times++;
      else steps.push({ plain, times: 1, tail: false });
    }
    if (free > done) steps.push({ plain: free - done, times: 1, tail: true });
    return {
      steps, min, max, end: increase ? n + count : n - count,
      total: count + Number(free > done)
    };
  }

  function instruction(step, increase) {
    if (step.tail) return 'Strikk ' + step.plain + ' rett til slutt';
    const action = increase ? 'øk i neste maske' : 'strikk 2 rett sammen';
    return step.plain
      ? 'Strikk ' + step.plain + ' rett, ' + action
      : action[0].toUpperCase() + action.slice(1);
  }

  function summary({ min, max }, count, increase) {
    if (count === 1) return (increase ? 'Øk' : 'Fell') + ' én maske på pinnen.';
    if (!max) return increase ? 'Øk i hver maske.' : 'Strikk to og to masker sammen.';
    const gap = min === max ? String(max) : min + ' eller ' + max;
    return 'Strikk ' + gap + (gap === '1' ? ' maske' : ' masker') +
      ' mellom ' + (increase ? 'økingene.' : 'fellingene.');
  }

  const gauge = (cm, tension) => Math.max(1, Math.round(cm * tension / 10));
  const skeins = (meters, length) => Math.ceil(meters / length - 1e-10);
  return { number, format, adjust, pattern, instruction, summary, gauge, skeins };
})();

if (typeof module !== 'undefined') module.exports = Knit;
