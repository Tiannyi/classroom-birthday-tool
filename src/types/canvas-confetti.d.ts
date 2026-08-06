declare module 'canvas-confetti' {
  interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    angle?: number;
    origin?: { x?: number; y?: number };
  }

  const confetti: (options?: ConfettiOptions) => void;
  export default confetti;
}
