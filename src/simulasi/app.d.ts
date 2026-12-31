export function mulai(
  kanvas: HTMLCanvasElement,
  gambar: { peta: Uint8Array; titik: Uint8Array },
): { berhenti: () => void }
