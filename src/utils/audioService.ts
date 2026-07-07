class AmbientAudioService {
  private activeAudio: HTMLAudioElement | null = null;
  private isMuted: boolean = false;

  setMute(mute: boolean) {
    this.isMuted = mute;
    if (this.activeAudio) {
      this.activeAudio.muted = mute;
    }
  }

  getMute(): boolean {
    return this.isMuted;
  }

  playThemeAudio(theme: string) {
    this.stop();

    if (this.isMuted) return;

    let audioUrl = "";
    if (theme === "rainy") {
      // High fidelity Rain looping SFX
      audioUrl = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"; // fallback or static CDN loops
      audioUrl = "https://assets.mixkit.co/active_storage/sfx/2433/2433-84.wav";
    } else if (theme === "ocean") {
      // Ocean waves loop
      audioUrl = "https://assets.mixkit.co/active_storage/sfx/1188/1188-84.wav";
    } else if (theme === "fireplace") {
      // Wood crackling fireplace loop
      audioUrl = "https://assets.mixkit.co/active_storage/sfx/2438/2438-84.wav";
    }

    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.loop = true;
        audio.volume = 0.25;
        audio.muted = this.isMuted;
        audio.play().catch(e => {
          // Normal browser auto-play policy block warning
          console.debug("Autoplay audio blocked until user gesture", e);
        });
        this.activeAudio = audio;
      } catch (err) {
        console.error("Failed to initialise ambient audio", err);
      }
    }
  }

  stop() {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
      } catch (e) {}
      this.activeAudio = null;
    }
  }
}

export const audioService = new AmbientAudioService();
