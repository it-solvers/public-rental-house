// Public rental reference screens use clean white surfaces, blue actions,
// restrained gray dividers and red recruitment/status emphasis.
export const palette = (dark: boolean) => dark
  ? { bg:'#111820', card:'#1c2732', text:'#f7f8fa', muted:'#aeb8c2', accent:'#58a8f5', border:'#3a4856', danger:'#ff5b5b', soft:'#25313d' }
  : { bg:'#ffffff', card:'#ffffff', text:'#222222', muted:'#777b82', accent:'#0868b5', border:'#e5e8ee', danger:'#d71920', soft:'#f3f5fa' };
export type Colors = ReturnType<typeof palette>;
