export const palette = (dark: boolean) => dark ? { bg:'#101820', card:'#1e2935', text:'#f6f8fa', muted:'#b9c5d0', accent:'#81b9ff', border:'#617283' } : { bg:'#f4f7fa', card:'#ffffff', text:'#172331', muted:'#4b5c6b', accent:'#0056a6', border:'#a8b5c2' };
export type Colors = ReturnType<typeof palette>;
