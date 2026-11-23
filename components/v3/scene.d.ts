export function startHero(opts: {
  canvas: HTMLCanvasElement;
  root: HTMLElement;
  base: string;
  onReady?: () => void;
  onError?: () => void;
}): () => void;
