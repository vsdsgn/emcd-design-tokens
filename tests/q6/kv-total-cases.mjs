export const LONG_VALUE = '1234567890'.repeat(10) + '.12345678 BTC';
export const fixtures = [];
for (const emphasis of ['default', 'muted', 'total']) for (const state of ['default', 'skeleton', 'no-data', 'stale']) for (const leader of [false, true]) for (const content of ['short', 'long']) {
  if (content === 'long' && !['default', 'stale'].includes(state)) continue;
  const key = `${emphasis}/${state}/${leader}/${content}`;
  fixtures.push({ key, emphasis, state, leader, content, props: { emphasis, state, leader, label: 'Сумма', value: content === 'short' ? '42 BTC' : LONG_VALUE } });
}
export const cases = [];
for (const fixture of fixtures) for (const fit of [false, true]) for (const dir of ['ltr', 'rtl']) for (const scale of [1, 2]) for (const width of fixture.content === 'long' ? [280, 360] : [360]) {
  cases.push({ ...fixture, fit, dir, scale, width, id: `${fixture.key}/${fit}/${dir}/${scale}/${width}` });
}
