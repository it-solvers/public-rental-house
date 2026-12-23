export const palette = (dark: boolean) => dark ? { bg:'#101820', card:'#1e2935', text:'#f6f8fa', muted:'#b9c5d0', accent:'#81b9ff', border:'#617283', danger:'#ff6b6b', soft:'#263442' } : { bg:'#ffffff', card:'#ffffff', text:'#202124', muted:'#74777d', accent:'#0068b7', border:'#e0e4eb', danger:'#d81313', soft:'#f4f6fa' };
export type Colors = ReturnType<typeof palette>;
