// Simple audio synth context
let audioCtx: AudioContext | null = null;
let bgOscillators: any[] = [];
let isMusicPlaying = false;

const getCtx = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
};

export const startBackgroundMusic = () => {
  if (isMusicPlaying) return;
  
  const ctx = getCtx();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  isMusicPlaying = true;
  playMelodyLoop();
};

export const stopBackgroundMusic = () => {
  isMusicPlaying = false;
  bgOscillators.forEach(osc => {
    try { osc.stop(); } catch(e){}
    try { osc.disconnect(); } catch(e){}
  });
  bgOscillators = [];
};

const playMelodyLoop = () => {
  if (!isMusicPlaying) return;
  const ctx = getCtx();
  
  // A very simple, slow, playful nursery-rhyme style sequence
  // C4, E4, G4, C5 sequence
  const notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63]; 
  let noteIndex = 0;

  const playNextNote = () => {
    if (!isMusicPlaying) return;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'triangle'; // Softer than square
    osc.frequency.value = notes[noteIndex];
    
    // Low volume for background
    gain.gain.setValueAtTime(0.02, ctx.currentTime); 
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
    
    bgOscillators.push(osc);
    
    // Clean up old oscillators
    if (bgOscillators.length > 5) bgOscillators.shift();

    noteIndex = (noteIndex + 1) % notes.length;
    
    setTimeout(playNextNote, 2000); // Play a note every 2 seconds (slow pace)
  };

  playNextNote();
};

export const speak = (text: string) => {
  if (!window.speechSynthesis) return;
  
  window.speechSynthesis.cancel(); // Cancel previous

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR';
  utterance.rate = 0.9;
  utterance.pitch = 1.1;

  window.speechSynthesis.speak(utterance);
};

export const playSound = (type: 'correct' | 'wrong' | 'pop' | 'shuffle') => {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'correct') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } else if (type === 'wrong') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } else if (type === 'shuffle') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(100, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } else {
    // Pop
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }
};