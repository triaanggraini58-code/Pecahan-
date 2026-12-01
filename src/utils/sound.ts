// Web Audio API Synthesizer + Indonesian Web Speech API narration

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private voiceEnabled = true;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.stopSpeaking();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setVoiceEnabled(val: boolean) {
    this.voiceEnabled = val;
    if (!val) {
      this.stopSpeaking();
    }
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.07, 'triangle', 0.1);
  }

  public playShade(count: number) {
    // Ascending pentatonic notes C5, D5, E5, G5, A5, C6, D6, E6...
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const note = pentatonic[Math.max(0, count - 1) % pentatonic.length];
    this.playTone(note, 0.14, 'sine', 0.14);
  }

  public playStep() {
    this.playTone(440, 0.08, 'sine', 0.09);
    this.playTone(660, 0.1, 'sine', 0.09, 0.05);
  }

  public playCorrect(streak = 1) {
    // Cheerful major triad chime
    this.playTone(523.25, 0.14, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.15, 0.08);
    this.playTone(783.99, 0.24, 'triangle', 0.18, 0.16);
    if (streak >= 3) {
      this.playTone(1046.5, 0.3, 'sine', 0.16, 0.24);
    }
  }

  public playWrong() {
    // Gentle non-harsh marimba double boop
    this.playTone(260, 0.15, 'triangle', 0.14, 0);
    this.playTone(210, 0.22, 'triangle', 0.14, 0.12);
  }

  public playBadgeUnlock() {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((freq, i) => {
      this.playTone(freq, i === fanfare.length - 1 ? 0.45 : 0.14, 'triangle', 0.16, i * 0.09);
    });
  }

  public playQuizFinish(isHighScore: boolean) {
    if (isHighScore) {
      const melody = [523.25, 587.33, 659.25, 783.99, 1046.5];
      melody.forEach((freq, i) => {
        this.playTone(freq, i === 4 ? 0.5 : 0.14, 'triangle', 0.17, i * 0.1);
      });
    } else {
      this.playTone(440, 0.15, 'sine', 0.14, 0);
      this.playTone(554.37, 0.2, 'sine', 0.14, 0.12);
      this.playTone(659.25, 0.3, 'sine', 0.15, 0.24);
    }
  }

  public speakText(text: string, onEnd?: () => void) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    if (!this.enabled || !this.voiceEnabled) {
      onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      // Convert fraction notation like "2/3" into natural Indonesian speech "2 per 3"
      const spoken = text
        .replace(/(\d+)\s+(\d+)\/(\d+)/g, '$1, $2 per $3')
        .replace(/(\d+)\/(\d+)/g, '$1 per $2')
        .replace(/</g, ' kurang dari ')
        .replace(/>/g, ' lebih besar dari ')
        .replace(/=/g, ' sama dengan ')
        .replace(/\+/g, ' ditambah ')
        .replace(/\s-\s/g, ' dikurangi ');

      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = 'id-ID';
      utterance.rate = 0.96;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) {
        utterance.voice = idVoice;
      }

      utterance.onend = () => onEnd?.();
      utterance.onerror = () => onEnd?.();
      window.speechSynthesis.speak(utterance);
    } catch {
      onEnd?.();
    }
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const sound = new SoundEngine();
