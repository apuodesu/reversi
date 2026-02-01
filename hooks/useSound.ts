'use client';

import { useCallback, useRef, useEffect } from 'react';

type SoundType = 'place' | 'flip' | 'win' | 'lose' | 'draw' | 'undo';

// Base64 encoded short beep sounds (自前の音データ)
const SOUNDS = {
  place: 'data:audio/wav;base64,UklGRl4FAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToFAACAf4B/gH+Af4J/i3+Zf6x/w3/Yf+p/8n/2f/J/6X/bf8l/tX+hf45/fX9wf2d/Y39jf2h/cn+Af5J/pn+7f89/33/sf/R/9n/zf+p/3H/Kf7V/oH+Of4B/dn9wf3B/dn+Af49/oX+2f8x/4H/wf/p/AIA=',
  flip: 'data:audio/wav;base64,UklGRl4FAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToFAACAf35/fH97f3t/fH9+f4F/hX+Kf5B/l3+ef6V/rH+yf7h/vX/Bf8R/xn/Hf8Z/xH/Bf71/uH+yf6x/pX+ef5d/kH+Kf4V/gX9+f3x/e397f3x/fn+Af4N/h3+Lf49/lH+Zf55/o3+of6x/sH+0f7d/un+8f75/v3+/f79/vn+8f7p/tn+yf65/qn+lf6B/m3+Wf5F/jH+Hf4N/gH9+f3x/fH98f35/',
  undo: 'data:audio/wav;base64,UklGRl4FAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToFAACAf4J/hH+Gf4l/jH+Pf5J/lX+Yf5t/nn+hf6N/pn+of6t/rX+vf7F/s3+0f7Z/t3+4f7l/un+6f7p/un+5f7h/t3+2f7R/sn+wf65/rH+pf6d/pH+hf55/m3+Yf5V/kn+Pf4x/iX+Gf4R/gn+Af39/fn99f31/fn9/f4B/',
  win: 'data:audio/wav;base64,UklGRsQKAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YaAKAACAf4B/gH+Af4F/g3+Ff4h/jH+Qf5V/m3+hf6d/rn+1f7x/w3/Kf9F/13/df+J/5n/qf+1/7n/vf+9/7n/sf+l/5X/gf9t/1X/Of8h/wX+5f7F/qX+gf5d/jn+Ff3x/c39qf2J/Wn9Tf01/SH9Ef0F/QH9Af0F/RH9If05/VX9df2Z/cH97f4d/lH+hf69/vX/Lf9l/53/0fwGADoAbgCeAM4A+gEmAU4BcgGSAa4BxgHaAeYB8gH6Af4B+gHyAeYB1gHCAaoBlgF+AWYBTAE6ASoBGgEOAQYBAgEGAQ4BGgEqAToBUAFoAYABnAG4AdgB9AIUAjQCVAJ0ApACsALMBugHBAMgAzgDUANkB3QHhAOQA5gDnAOcA5gDkAOEA3QDYAdIAywDDALoAsQCnAJwAkQCFAHkAbABfAFEAQwA1ACcAGQALAP7/8f/k/9f/y//A/7X/q/+i/5r/kv+L/4X/gH98/3n/d/92/3b/d/95/3v/f/+E/4r/kP+X/5//p/+w/7n/wv/M/9X/3//p//L/+/8DAAMARQA=',
  lose: 'data:audio/wav;base64,UklGRl4GAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToGAACAf4B/gH+Af4F/g3+Ef4d/in+Nf5F/lX+Zf55/o3+of61/sn+3f7x/wX/Ff8p/zn/Sf9Z/2X/cf99/4X/jf+R/5X/mf+Z/5n/lf+R/4X/ef9Z/0n/Nf8l/xH+/f7p/tX+wf6t/pn+hf5x/l3+Sf41/iH+Df39/en91f3F/bX9pf2V/Yn9ff1x/Wn9Yf1d/Vn9Wf1Z/V39Yf1p/Xn9jf2l/cH93f39/iH+Rf5l/on+sf7l/wn/Lf9R/3X/lf+1/9H/7fwKACYAQgBaAG4AlgCyAMYA2gDqAPYBCgEeATIBRgFaAWoBdgF+AYYBigGKAYoBhgF+AXIBZAFUAUAA=',
  draw: 'data:audio/wav;base64,UklGRpQDAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YXADAACAf4B/gH+Bf4N/hX+If4x/kH+Vf5p/oH+mf6x/sn+4f75/xH/Jf89/1H/Zf91/4X/kf+d/6X/rf+x/7H/sf+t/6X/nf+R/4X/df9l/1H/Of8R/vn+4f7J/rH+mf6B/mn+Vf5B/jH+If4V/g3+Bf4B/gH+Bf4N/hX+If4x/kH+Vf5p/oH+mf6x/sn+4f75/xH/Jf89/1H/Zf91/4X/kf+d/6X/rf+x/7H/sf+t/6X/nf+R/4X/df9l/1H/Of8R/vn+4f7J/rH+mf6B/mn+Vf5B/jH+If4V/g3+Bf4B/gH+Bf4N/hX+If4x/kH+Vf5p/oH+m',
};

export function useSound() {
  const audioElementsRef = useRef<{ [key: string]: HTMLAudioElement }>({});
  const isEnabledRef = useRef(false);

  // Pre-create audio elements
  useEffect(() => {
    // Create audio elements for each sound
    Object.entries(SOUNDS).forEach(([key, dataUrl]) => {
      const audio = new Audio(dataUrl);
      audio.volume = 0.5;
      audio.preload = 'auto';
      audioElementsRef.current[key] = audio;
    });

    // Enable audio on first interaction
    const enableAudio = () => {
      isEnabledRef.current = true;
      // Play silent sound to unlock audio
      const silentAudio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=');
      silentAudio.volume = 0.01;
      silentAudio.play().catch(() => {});
    };

    document.addEventListener('touchstart', enableAudio, { once: true, passive: true });
    document.addEventListener('touchend', enableAudio, { once: true, passive: true });
    document.addEventListener('click', enableAudio, { once: true });

    return () => {
      document.removeEventListener('touchstart', enableAudio);
      document.removeEventListener('touchend', enableAudio);
      document.removeEventListener('click', enableAudio);
    };
  }, []);

  const playSound = useCallback((type: SoundType) => {
    const audio = audioElementsRef.current[type];
    if (audio) {
      // Reset and play
      audio.currentTime = 0;
      audio.play().catch(() => {
        // Fallback: create new audio and play
        const newAudio = new Audio(SOUNDS[type]);
        newAudio.volume = 0.5;
        newAudio.play().catch(() => {});
      });
    }
  }, []);

  return { playSound };
}
