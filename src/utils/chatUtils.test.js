import { formatAIMessage } from './chatUtils';

test('renders LaTeX text content without showing its command', () => {
  const html = formatAIMessage('\\(2 \\times \\text{số hạng 1}\\)');

  expect(html).toContain('2 × số hạng 1');
  expect(html).not.toContain('text(');
});

test('renders legacy bare exponents used by saved practice items', () => {
  const html = formatAIMessage('25a^2 + 4b^{2} - 20ab');

  expect(html).toContain('a<sup>2</sup>');
  expect(html).toContain('b<sup>2</sup>');
});

test('renders a bare LaTeX fraction without requiring delimiters', () => {
  const html = formatAIMessage('Kết quả là \\frac{a}{b}.');

  expect(html).toContain('math-fraction');
});

test('renders bare cdot and frac expressions from OCR math prompts', () => {
  const html = formatAIMessage('Thực hiện phép tính: \\frac{1}{9} - 0,3 \\cdot \\frac{5}{9} + \\frac{1}{3} + 5');

  expect(html).toContain('math-fraction');
  expect(html).toContain('·');
  expect(html).not.toContain('\\cdot');
  expect(html).not.toContain('\\frac');
});

test('normalizes duplicated Gemini math escaping', () => {
  const html = formatAIMessage('Chọn \\\\(x + 1\\\\)^2.');

  expect(html).toContain('math-formula');
  expect(html).not.toContain('\\\\(');
});

test('renders a chemistry equation and a stored broken arrow', () => {
  const html = formatAIMessage('$Al + HCl \\rightarrow AlCl_3 + H_2$');
  const broken = formatAIMessage('$Al + HCl \rightarrow AlCl_3 + H_2$');
  const bare = formatAIMessage('Al + HCl ightarrow AlCl_3');

  expect(html).toContain('→');
  expect(html).toContain('<sub>3</sub>');
  expect(html).toContain('<sub>2</sub>');
  expect(html).not.toContain('ightarrow');
  expect(broken).toContain('→');
  expect(broken).not.toContain('ightarrow');
  expect(bare).toContain('→');
  expect(bare).toContain('<sub>3</sub>');
});

test('subscripts only the next token and renders \\dots instead of the word dots', () => {
  const html = formatAIMessage('\\(Cs_2O + H_2O \\rightarrow \\dots CsOH\\)');
  expect(html).toContain('Cs<sub>2</sub>O + H<sub>2</sub>O → … CsOH');
  expect(html).not.toContain('dots');
  expect(formatAIMessage('H_2SO_4')).toBe('H<sub>2</sub>SO<sub>4</sub>');
});

test('renders mhchem \\ce and equilibrium arrows', () => {
  expect(formatAIMessage('$\\ce{2Na + 2H2O -> 2NaOH + H2}$')).toContain('2Na + 2H₂O → 2NaOH + H₂');
  expect(formatAIMessage('\\(N_2 + 3H_2 \\rightleftharpoons 2NH_3\\)')).toContain('⇌');
  expect(formatAIMessage('\\(a \\cdots b \\cdot c\\)')).not.toContain('·s');
});

test('drops an unclosed \\text wrapper instead of showing text(', () => {
  const html = formatAIMessage('Cho các chất: \\( \\text{CaSO}_4 \\), \\( \\text{KCl \\), \\( \\text{H}_3\\text{PO}_4 \\).');
  expect(html).not.toContain('text(');
  expect(html).toContain('KCl');
  expect(html).toContain('CaSO<sub>4</sub>');
});
