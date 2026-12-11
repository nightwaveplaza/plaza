const VISUAL_BARS = 'rgba(255,255,255,0.6)';
const MAX_FREQ_VISUAL = 10000;

let canvasWidth = 0;
let canvasHeight = 0;
let visualBars = 0;
let visualEnabled = false;
let rafId: number | null = null;
let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let source: MediaElementAudioSourceNode | null = null;
let canvas: HTMLCanvasElement | null = null;
let canvasContext: CanvasRenderingContext2D | null = null;
let frequencyData: Uint8Array<ArrayBuffer> | null = null;

function calcVisualFreqs(): void {
  if (!context || !analyser) {
    return;
  }

  visualBars = 0;
  const sampleRate = context.sampleRate;
  const freqStep = sampleRate / (analyser.frequencyBinCount * 2);
  let endFreq = freqStep;

  while (endFreq + freqStep < MAX_FREQ_VISUAL && visualBars < analyser.frequencyBinCount) {
    endFreq += freqStep;
    visualBars += 1;
  }
}

function visualize(): void {
  if (!visualEnabled || !analyser || !frequencyData || !canvas || !canvasContext) {
    return;
  }

  rafId = requestAnimationFrame(visualize);

  if (document.hidden || canvas.clientWidth === 0 || canvas.clientHeight === 0) {
    return;
  }

  if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    canvasWidth = canvas.width;
    canvasHeight = canvas.height;
  }

  canvasContext.clearRect(0, 0, canvasWidth, canvasHeight);
  analyser.getByteFrequencyData(frequencyData);

  // Fractional width keeps the whole spectrum inside the canvas
  const width = canvasWidth / visualBars;
  canvasContext.fillStyle = VISUAL_BARS;

  for (let i = 0; i < visualBars; i++) {
    const height = Math.ceil((canvasHeight * (frequencyData[i] ?? 0)) / 255);
    const x = Math.floor(i * width);
    const barWidth = Math.max(1, Math.floor((i + 1) * width) - x);
    canvasContext.fillRect(x, canvasHeight - height, barWidth, height);
  }
}

/**
 * Shared singleton visualizer for HTML5 audio playback
 */
export function useVisual(): {
  prepareVisual: () => void;
  startVisual: (audio: HTMLAudioElement, cvs: HTMLCanvasElement) => void;
  stopVisual: () => void;
} {
  // Create or resume AudioContext synchronously inside a user gesture
  function prepareVisual(): void {
    try {
      if (!context) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          return;
        }
        context = new AudioCtx();
      }

      if (context.state === 'suspended') {
        context.resume().catch(() => {});
      }
    } catch {
      context = null;
    }
  }

  function startVisual(audio: HTMLAudioElement, cvs: HTMLCanvasElement): void {
    stopVisual();
    prepareVisual();

    if (!context) {
      return;
    }

    try {
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      source = context.createMediaElementSource(audio);
      source.connect(context.destination);
      source.connect(analyser);
    } catch {
      analyser?.disconnect();
      source?.disconnect();
      analyser = null;
      source = null;
      return;
    }

    canvas = cvs;
    canvasContext = canvas.getContext('2d');
    if (!canvasContext) {
      analyser.disconnect();
      source.disconnect();
      analyser = null;
      source = null;
      canvas = null;
      return;
    }

    if (canvas.clientWidth > 0 && canvas.clientHeight > 0) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }
    canvasWidth = canvas.width;
    canvasHeight = canvas.height;

    frequencyData = new Uint8Array(analyser.frequencyBinCount);
    calcVisualFreqs();

    visualEnabled = true;
    visualize();
  }

  function stopVisual(): void {
    visualEnabled = false;

    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    if (canvasContext && canvas) {
      canvasContext.clearRect(0, 0, canvas.width, canvas.height);
    }

    canvasContext = null;
    canvas = null;
    frequencyData = null;

    analyser?.disconnect();
    source?.disconnect();
    analyser = null;
    source = null;
  }

  return {
    prepareVisual,
    startVisual,
    stopVisual,
  };
}
