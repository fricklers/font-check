import { css } from './style.ts';

declare global {
  var exitFont: (() => void) | undefined;
}

const LATIN = 'mmMwWLliI0O&1';
const BASES = ['monospace', 'serif'];
const WEIGHTS = ['Thin', 'Extra Light', 'Light', 'Regular', 'Medium', 'Semi Bold', 'Bold', 'Extra Bold', 'Black'];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: (Node | string)[]) {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...children);
  return node;
}

function button(className: string, onClick: () => unknown, ...children: (Node | string)[]) {
  const node = el('button', className, ...children);
  node.addEventListener('click', onClick);
  return node;
}

function start(): void {
  const canvas = document.createElement('canvas').getContext('2d');
  if (!canvas) throw new Error('Canvas is not available');

  const measure = (family: string, text: string): string => {
    canvas.font = `72px ${family}`;
    const { width, actualBoundingBoxAscent, actualBoundingBoxRight } = canvas.measureText(text);
    return [width, actualBoundingBoxAscent, actualBoundingBoxRight].join();
  };
  const differs = (family: string, text: string) => (base: string) =>
    measure(`${family}, ${base}`, text) !== measure(base, text);
  const hasLatin = (family: string): boolean => BASES.some(differs(family, LATIN));

  const inspect = (target: Element) => {
    const style = getComputedStyle(target);
    const stack = style.fontFamily.split(',').map((family) => family.trim());
    const text = [...target.childNodes].find((node) => node instanceof Text && node.data.trim())?.nodeValue ?? '';
    const letters = /\p{Script=Latin}/u.test(text) ? '' : text.replace(/[^\p{L}\p{M}]/gu, '').slice(0, 100);
    const family =
      stack.find((name) => letters && BASES.every(differs(name, letters))) ?? stack.find(hasLatin) ?? style.fontFamily;
    return { style, family, name: family.replace(/^["']|["']$/g, '') };
  };

  const onGoogle = (name: string): boolean =>
    [...document.querySelectorAll<HTMLLinkElement>('link[href*="//fonts.googleapis.com/"]')]
      .flatMap((link) => new URL(link.href).searchParams.getAll('family'))
      .flatMap((families) => families.split('|'))
      .some((family) => family.split(':')[0] === name);

  const place = (node: HTMLElement, { clientX, clientY }: MouseEvent): void => {
    node.hidden = false;
    node.style.left = `${Math.max(8, Math.min(clientX + 12, innerWidth - node.offsetWidth - 8))}px`;
    node.style.top = `${Math.max(8, Math.min(clientY + 16, innerHeight - node.offsetHeight - 8))}px`;
  };

  const showTip = (target: Element, event: MouseEvent): void => {
    const { style, name } = inspect(target);
    const weight = WEIGHTS[Math.round(Number(style.fontWeight) / 100) - 1] ?? style.fontWeight;
    tip.replaceChildren(name, el('small', '', `${style.fontSize} · ${weight}`));
    place(tip, event);
  };

  const showCard = (target: Element, event: MouseEvent): void => {
    const { style, family, name } = inspect(target);
    canvas.fillStyle = style.color;
    const color = canvas.fillStyle;
    const hint = el('small', '', 'Click a value to copy');
    const copy = async (text: string): Promise<void> => {
      try {
        await navigator.clipboard.writeText(text);
        hint.textContent = 'Copied';
      } catch {
        hint.textContent = 'Could not copy on this page';
      }
    };
    const value = (label: string, text: string, className = '', ...icon: Node[]) =>
      button(`value ${className}`, () => copy(text), el('small', '', label), el('span', '', ...icon, text));
    const swatch = el('span', 'swatch');
    swatch.style.background = color;
    const title = el('div', 'name', name);
    const sample = el('div', 'sample', 'AaBbCcDdEeFfGgHhIiJjKkLlMm');
    title.style.fontFamily = sample.style.fontFamily = family;
    const link = el('a', '', 'Google Fonts ↗');
    link.href = `https://fonts.google.com/specimen/${encodeURIComponent(name).replaceAll('%20', '+')}`;
    link.target = '_blank';
    link.rel = 'noreferrer';
    const rules = [
      `font-family: ${style.fontFamily};`,
      `font-size: ${style.fontSize};`,
      `font-weight: ${style.fontWeight};`,
      `line-height: ${style.lineHeight};`,
      `letter-spacing: ${style.letterSpacing};`,
      `color: ${color};`,
    ].join('\n');
    const card = el('div', 'card');
    const close = button('close', () => card.remove(), '✕');
    close.ariaLabel = 'Close';
    card.append(
      el('div', '', el('div', 'row', title, close), ...(onGoogle(name) ? [link] : [])),
      el(
        'div',
        'grid',
        value('Size', style.fontSize),
        value('Line height', style.lineHeight),
        value('Spacing', style.letterSpacing),
        value('Weight', style.fontWeight),
        value('Element', target.localName),
        value('Color', color, '', swatch),
        value('Font stack', style.fontFamily, 'stack'),
      ),
      sample,
      el(
        'div',
        'row',
        hint,
        button('css', () => copy(rules), 'Copy CSS'),
      ),
    );
    tip.hidden = true;
    tip.before(card);
    place(card, event);
  };

  const listeners = new AbortController();
  const exit = (): void => {
    listeners.abort();
    host.remove();
    globalThis.exitFont = undefined;
  };
  const host = el('div');
  const tip = el('div', 'tip');
  tip.hidden = true;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  const root = host.attachShadow({ mode: 'open' });
  root.adoptedStyleSheets = [sheet];
  root.append(button('exit', exit, 'Exit font-check'), tip);
  host.popover = 'manual';
  document.documentElement.append(host);
  host.showPopover();
  globalThis.exitFont = exit;

  const options = { capture: true, signal: listeners.signal };
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'mousemove'] as const) {
    window.addEventListener(
      type,
      (event) => {
        if (!host.isConnected) return exit();
        const target = event.composedPath()[0];
        if (event.target === host || !(target instanceof Element)) {
          tip.hidden = true;
          return;
        }
        if (type === 'mousemove') return showTip(target, event);
        event.preventDefault();
        event.stopImmediatePropagation();
        if (type === 'click') showCard(target, event);
      },
      options,
    );
  }
  window.addEventListener('keydown', (event) => event.key === 'Escape' && exit(), options);
}

if (globalThis.exitFont) globalThis.exitFont();
else start();
