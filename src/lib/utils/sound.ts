export type Cue = "correct" | "wrong" | "levelUp" | "achievement" | "complete";

const TONES: Record<Cue, number[]> = { correct: [660, 880], wrong: [220, 165], levelUp: [523, 659, 784, 1047], achievement: [784, 988, 1175], complete: [523, 784] };

let context: AudioContext | null = null;

/** Synthesised beeps: no audio files. Only ever called after a user gesture or during play. */
export function playCue(cue: Cue) {
  try {
    context ??= new AudioContext();
    void context.resume();
    TONES[cue].forEach((freq, i) => {
      const osc = context!.createOscillator();
      const gain = context!.createGain();
      const at = context!.currentTime + i * 0.09;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.14);
      osc.connect(gain).connect(context!.destination);
      osc.start(at);
      osc.stop(at + 0.15);
    });
  } catch {
    // Audio is optional.
  }
}
