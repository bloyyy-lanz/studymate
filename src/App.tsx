import * as React from 'react';
import { useState, useEffect, useRef, useCallback } from 'react';
// ============================================================================
// 1. WEB AUDIO SYNTHESIZER, PARTICLE CANVAS & UNIFIED BRAND IDENTITY
// ============================================================================

class StudyMateAudioEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientActive: boolean = false;
  private ambientVolume: number = 0.25;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTap() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playFlip() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.08);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playSwitch() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playSuccess() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.055, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.25);
    });
  }

  playProUnlock() {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      gain.gain.setValueAtTime(0.07, now + idx * 0.075);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.45);
    });
  }

  toggleAmbient(enable: boolean, volume?: number) {
    if (typeof volume === 'number') this.ambientVolume = volume;
    if (!enable) {
      if (this.ambientSource) {
        try {
          this.ambientSource.stop();
          this.ambientSource.disconnect();
        } catch {}
        this.ambientSource = null;
      }
      this.ambientActive = false;
      return;
    }
    if (this.ambientActive) {
      this.setAmbientVolume(this.ambientVolume);
      return;
    }
    const ctx = this.getContext();
    if (!ctx) return;

    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(this.ambientVolume * 0.22, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);

    this.ambientSource = source;
    this.ambientGain = gain;
    this.ambientActive = true;
  }

  setAmbientVolume(volume: number) {
    this.ambientVolume = volume;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(volume * 0.22, this.ctx.currentTime, 0.05);
    }
  }
}

const soundFX = new StudyMateAudioEngine();

const InteractiveConstellationCanvas = ({ isDark }: { isDark: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: -9999, y: -9999 };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    const palette = ['#5B46F6', '#9D4EDD', '#EC4899', '#7C69FF'];
    const count = Math.min(42, Math.floor((width * height) / 30000));
    const particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 2 + Math.random() * 2.2,
      color: palette[i % palette.length],
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = isDark ? 0.55 : 0.42;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = isDark ? 'rgba(124, 105, 255, 0.16)' : 'rgba(91, 70, 246, 0.12)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const mdist = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (mdist < 170) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = isDark ? 'rgba(236, 72, 153, 0.28)' : 'rgba(157, 78, 221, 0.24)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isDark]);

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
};

const StudyMateLogo = ({
  size = 42,
  showText = true,
  animated = false,
  darkText = false,
}: {
  size?: number;
  showText?: boolean;
  animated?: boolean;
  darkText?: boolean;
}) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: `${Math.round(size * 0.28)}px` }}>
    <div
      className={animated ? 'sm-logo-badge-anim' : 'sm-logo-hover'}
      style={{
        width: size,
        height: size,
        borderRadius: `${Math.round(size * 0.27)}px`,
        boxShadow: '0 12px 28px rgba(91, 70, 246, 0.34)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <defs>
          <linearGradient id="studyMateUnifiedGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5B46F6" />
            <stop offset="52%" stopColor="#9D4EDD" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="96" height="96" rx="26" fill="url(#studyMateUnifiedGrad)" />
        <circle className={animated ? 'sm-node-left' : ''} cx="38" cy="34" r="10.5" fill="#FACC15" />
        <circle className={animated ? 'sm-node-right' : ''} cx="62" cy="34" r="10.5" fill="#FFFFFF" />
        <path d="M18 54C29 50 42 53 48 59V80C42 74 29 71 18 75V54Z" fill="#FFFFFF" />
        <path d="M82 54C71 50 58 53 52 59V80C58 74 71 71 82 75V54Z" fill="#FFFFFF" />
      </svg>
    </div>

    {showText && (
      <span
        className={animated ? 'sm-wordmark-anim' : ''}
        style={{
          fontSize: `${Math.round(size * 0.56)}px`,
          fontWeight: 800,
          letterSpacing: '-0.035em',
          lineHeight: 1,
        }}
      >
        <span style={{ color: darkText ? '#F8FAFC' : '#1E1B4B' }}>Study</span>
        <span
          style={{
            background: 'linear-gradient(90deg, #5B46F6 0%, #9D4EDD 52%, #EC4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Mate
        </span>
      </span>
    )}
  </div>
);

// --- 5-SECOND CATCHY CINEMATIC INTRODUCTION SCREEN ---
const AnimatedIntroScreen = ({
  onComplete,
  theme,
}: {
  onComplete: () => void;
  theme: AppTheme;
}) => {
  const [exiting, setExiting] = useState(false);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const s1 = setTimeout(() => setStage(1), 1300);
    const s2 = setTimeout(() => setStage(2), 2700);
    const s3 = setTimeout(() => setStage(3), 3900);
    const exitTimer = setTimeout(() => setExiting(true), 4600);
    const doneTimer = setTimeout(() => onComplete(), 5050);

    return () => {
      clearTimeout(s1);
      clearTimeout(s2);
      clearTimeout(s3);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const stageHeadlines = [
    'Your Academic Battleground Starts Here',
    '3D Active-Recall Flashcards & AI Mock Exams',
    'Live Collaborative Whiteboards & Peer Mentors',
    'Ready Your Battle. Launch StudyMate.',
  ];

  const stagePills = [
    ['Peer Tutors', '3D Recall Drills', 'AI Mock Exams'],
    ['Shuffle & Timed Drills', 'Lecture PDF Converter', 'Instant Explanations'],
    ['Interactive Canvas', 'File Sharing Chat', '15-Min Priority Match'],
    ['Campus-Ready Platform', 'Built for Exam Week', 'Entering Workspace'],
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: theme.isDark
          ? 'radial-gradient(circle at 50% 40%, #261E54 0%, #090812 100%)'
          : 'radial-gradient(circle at 50% 40%, #FFFFFF 0%, #ECEBFF 55%, #FCE7F3 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'scale(1.05)' : 'scale(1)',
        transition: 'opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div className="sm-splash-ring-outer" />
      <div className="sm-splash-ring-inner" />

      <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '540px', width: '100%' }}>
        <div
          style={{
            display: 'inline-block',
            background: theme.primarySoft,
            color: theme.primary,
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            padding: '6px 14px',
            borderRadius: '999px',
            marginBottom: '20px',
            border: `1px solid ${theme.border}`,
          }}
        >
          Next-Gen Student Command Center
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <StudyMateLogo size={88} showText={true} animated={true} darkText={theme.isDark} />
        </div>

        <h2
          key={stage}
          className="sm-tagline-anim"
          style={{
            marginTop: '22px',
            marginBottom: '14px',
            fontSize: '22px',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: theme.text,
            minHeight: '32px',
          }}
        >
          {stageHeadlines[stage]}
        </h2>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '28px' }}>
          {stagePills[stage].map((pill, idx) => (
            <span
              key={pill}
              style={{
                background: idx === 1 ? theme.heroGradient : theme.cardBg,
                color: idx === 1 ? '#FFFFFF' : theme.text,
                border: `1px solid ${theme.border}`,
                padding: '7px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: 700,
                boxShadow: '0 8px 20px rgba(91, 70, 246, 0.12)',
                animation: `springRise 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) ${idx * 0.08}s both`,
              }}
            >
              {pill}
            </span>
          ))}
        </div>

        <div
          style={{
            width: '260px',
            height: '6px',
            borderRadius: '999px',
            background: theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(91, 70, 246, 0.14)',
            margin: '0 auto 18px',
            overflow: 'hidden',
          }}
        >
          <div className="sm-loader-bar-5s" />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.playTap();
            setExiting(true);
            setTimeout(onComplete, 200);
          }}
          style={{
            background: 'transparent',
            border: `1px solid ${theme.border}`,
            color: theme.subText,
            padding: '7px 16px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Enter Now
        </button>
      </div>
    </div>
  );
};

const SparkBurst = ({ active }: { active: boolean }) => {
  if (!active) return null;
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  const colors = ['#5B46F6', '#9D4EDD', '#EC4899', '#FACC15'];

  return (
    <div style={{ position: 'fixed', top: '50%', left: '50%', pointerEvents: 'none', zIndex: 2600 }}>
      {angles.map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <div
            key={angle}
            style={{
              position: 'absolute',
              width: i % 2 === 0 ? 10 : 7,
              height: i % 2 === 0 ? 10 : 7,
              borderRadius: i % 2 === 0 ? '50%' : '3px',
              background: colors[i % colors.length],
              ['--tx' as string]: `${Math.cos(rad) * 115}px`,
              ['--ty' as string]: `${Math.sin(rad) * 115}px`,
              animation: 'sparkFly 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards',
            }}
          />
        );
      })}
    </div>
  );
};

// --- CRISP VECTOR ICONS (STRICTLY ZERO EMOJIS) ---
const Icons = {
  Learn: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  Studio: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" />
    </svg>
  ),
  Console: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  ),
  Tutors: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Students: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Schedule: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="3" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Hours: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Chat: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Profile: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Crown: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M2 19h20v2H2v-2zm1.5-11L8 12l4-6 4 6 4.5-4-1.5 9H5L3.5 8z" />
    </svg>
  ),
  Lock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  VolumeOn: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  ),
  VolumeOff: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  ),
  CloudRain: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9" />
      <path d="M16 14v6" />
      <path d="M8 14v6" />
    </svg>
  ),
  Download: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Paperclip: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  ),
  Shuffle: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 3 21 3 21 8" />
      <line x1="4" y1="20" x2="21" y2="3" />
      <polyline points="21 16 21 21 16 21" />
      <line x1="15" y1="15" x2="21" y2="21" />
      <line x1="4" y1="4" x2="9" y2="9" />
    </svg>
  ),
  Play: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  Award: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
  Flame: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  Copy: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Pen: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 19l7-7 3 3-7 7-3-3z" />
      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    </svg>
  ),
  Zap: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Plus: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Star: ({ filled }: { filled: boolean }) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? '#FACC15' : 'none'} stroke="#FACC15" strokeWidth="2.2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Check: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Edit: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Trash: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  Upload: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  ),
  Close: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Send: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  LogOut: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  Video: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  ),
  GraduationCap: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  ),
  FileText: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  ),
  Repeat: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  ),
  ShieldCheck: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  ),
};

// --- UNIFIED THEME ---
interface AppTheme {
  isDark: boolean;
  bg: string;
  cardBg: string;
  solidCard: string;
  text: string;
  subText: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  success: string;
  successText: string;
  inputBg: string;
  border: string;
  glassBg: string;
  glassBorder: string;
  glassShadow: string;
  heroGradient: string;
}

const getUnifiedTheme = (isDark: boolean): AppTheme =>
  isDark
    ? {
        isDark: true,
        bg: '#0A0914',
        cardBg: 'rgba(23, 21, 40, 0.82)',
        solidCard: '#171528',
        text: '#F8F7FC',
        subText: '#94A3B8',
        primary: '#7C69FF',
        primarySoft: 'rgba(124, 105, 255, 0.18)',
        secondary: '#EC4899',
        secondarySoft: 'rgba(236, 72, 153, 0.18)',
        success: 'rgba(16, 185, 129, 0.22)',
        successText: '#34D399',
        inputBg: '#1F1C36',
        border: 'rgba(124, 105, 255, 0.20)',
        glassBg: 'rgba(20, 18, 36, 0.80)',
        glassBorder: 'rgba(255, 255, 255, 0.14)',
        glassShadow: '0 18px 44px rgba(0, 0, 0, 0.55)',
        heroGradient: 'linear-gradient(135deg, #4F46E5 0%, #8B5CF6 52%, #EC4899 100%)',
      }
    : {
        isDark: false,
        bg: '#F4F3FB',
        cardBg: 'rgba(255, 255, 255, 0.86)',
        solidCard: '#FFFFFF',
        text: '#1E1B4B',
        subText: '#64748B',
        primary: '#5B46F6',
        primarySoft: '#EDE9FE',
        secondary: '#EC4899',
        secondarySoft: '#FCE7F3',
        success: '#DCFCE7',
        successText: '#15803D',
        inputBg: '#FFFFFF',
        border: 'rgba(91, 70, 246, 0.14)',
        glassBg: 'rgba(255, 255, 255, 0.78)',
        glassBorder: 'rgba(255, 255, 255, 0.96)',
        glassShadow: '0 16px 40px rgba(91, 70, 246, 0.14)',
        heroGradient: 'linear-gradient(135deg, #4F46E5 0%, #8B5CF6 52%, #EC4899 100%)',
      };

const CircularProgressRing = ({
  percent,
  size = 82,
  stroke = 7,
  color,
  trackColor,
  label,
  subLabel,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  color: string;
  trackColor: string;
  label: string;
  subLabel?: string;
}) => {
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={trackColor} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          style={{ transition: 'stroke-dashoffset 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center', lineHeight: 1.1 }}>
        <div style={{ fontSize: size > 84 ? '16px' : '13px', fontWeight: 800 }}>{label}</div>
        {subLabel && <div style={{ fontSize: '9px', fontWeight: 700, opacity: 0.72, marginTop: '2px' }}>{subLabel}</div>}
      </div>
    </div>
  );
};

const GlobalStyles = ({ theme }: { theme: AppTheme }) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: ${theme.bg};
      color: ${theme.text};
      transition: background-color 0.35s ease, color 0.35s ease;
      overflow-x: hidden;
      -webkit-font-smoothing: antialiased;
    }

    @keyframes logoSpring {
      0% { opacity: 0; transform: scale(0.45) rotate(-12deg); }
      62% { opacity: 1; transform: scale(1.08) rotate(3deg); }
      100% { opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes nodePop {
      0% { opacity: 0; transform: translateY(12px) scale(0.3); }
      70% { opacity: 1; transform: translateY(-2px) scale(1.08); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes wordmarkReveal {
      0% { opacity: 0; transform: translateX(-16px); }
      100% { opacity: 1; transform: translateX(0); }
    }
    @keyframes loaderFill5s {
      0% { width: 0%; }
      100% { width: 100%; }
    }
    @keyframes pulseRingOuter {
      0% { transform: scale(0.86) rotate(0deg); opacity: 0.45; }
      50% { transform: scale(1.14) rotate(180deg); opacity: 0.22; }
      100% { transform: scale(0.86) rotate(360deg); opacity: 0.45; }
    }
    @keyframes pulseRingInner {
      0% { transform: scale(1.06); opacity: 0.55; }
      50% { transform: scale(0.92); opacity: 0.28; }
      100% { transform: scale(1.06); opacity: 0.55; }
    }
    @keyframes auraFloatOne {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(40px, 30px) scale(1.1); }
    }
    @keyframes auraFloatTwo {
      0%, 100% { transform: translate(0px, 0px) scale(1); }
      50% { transform: translate(-35px, 40px) scale(1.12); }
    }
    @keyframes springRise {
      0% { opacity: 0; transform: translateY(20px) scale(0.96); }
      65% { opacity: 1; transform: translateY(-3px) scale(1.008); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes cardShimmer {
      0% { transform: translateX(-120%) skewX(-20deg); }
      100% { transform: translateX(220%) skewX(-20deg); }
    }
    @keyframes toastSpring {
      0% { opacity: 0; transform: translate(-50%, -26px) scale(0.88); }
      65% { opacity: 1; transform: translate(-50%, 3px) scale(1.03); }
      100% { opacity: 1; transform: translate(-50%, 0) scale(1); }
    }
    @keyframes sparkFly {
      0% { opacity: 1; transform: translate(0, 0) scale(1); }
      100% { opacity: 0; transform: translate(var(--tx), var(--ty)) scale(0.2); }
    }
    @keyframes modalSpring {
      0% { opacity: 0; transform: scale(0.88) translateY(18px); }
      65% { opacity: 1; transform: scale(1.02) translateY(-2px); }
      100% { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes recPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.35; transform: scale(0.85); }
    }

    .sm-logo-badge-anim { animation: logoSpring 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
    .sm-logo-hover { transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
    .sm-logo-hover:hover { transform: scale(1.08) rotate(-4deg); }
    .sm-node-left { transform-origin: 38px 34px; animation: nodePop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) 0.24s both; }
    .sm-node-right { transform-origin: 62px 34px; animation: nodePop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) 0.36s both; }
    .sm-wordmark-anim { animation: wordmarkReveal 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.28s both; }
    .sm-tagline-anim { animation: springRise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }

    .sm-loader-bar-5s {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #5B46F6 0%, #9D4EDD 52%, #EC4899 100%);
      animation: loaderFill5s 4.6s linear forwards;
    }

    .sm-splash-ring-outer {
      position: absolute;
      width: 440px;
      height: 440px;
      border-radius: 50%;
      border: 1.5px dashed rgba(91, 70, 246, 0.28);
      animation: pulseRingOuter 14s linear infinite;
      pointer-events: none;
    }
    .sm-splash-ring-inner {
      position: absolute;
      width: 340px;
      height: 340px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(157, 78, 221, 0.22) 0%, rgba(236, 72, 153, 0.14) 55%, transparent 74%);
      animation: pulseRingInner 3.2s ease-in-out infinite;
      pointer-events: none;
    }

    .stagger-1 { animation: springRise 0.48s cubic-bezier(0.22, 1, 0.36, 1) 0.02s both; }
    .stagger-2 { animation: springRise 0.48s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both; }
    .stagger-3 { animation: springRise 0.48s cubic-bezier(0.22, 1, 0.36, 1) 0.14s both; }

    /* True 3D Flashcard Flip Physics */
    .flashcard-scene {
      perspective: 1200px;
      width: 100%;
      min-height: 240px;
      cursor: pointer;
    }
    .flashcard-inner {
      position: relative;
      width: 100%;
      min-height: 240px;
      transition: transform 0.62s cubic-bezier(0.34, 1.56, 0.64, 1);
      transform-style: preserve-3d;
    }
    .flashcard-inner.is-flipped { transform: rotateY(180deg); }
    .flashcard-face {
      position: absolute;
      inset: 0;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      border-radius: 24px;
      padding: 26px 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .flashcard-front {
      background: ${theme.solidCard};
      color: ${theme.text};
      border: 2px solid ${theme.primary};
      box-shadow: 0 14px 32px rgba(91, 70, 246, 0.12);
    }
    .flashcard-back {
      background: ${theme.heroGradient};
      color: #FFFFFF;
      transform: rotateY(180deg);
      box-shadow: 0 16px 36px rgba(91, 70, 246, 0.30);
    }

    .rec-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #EF4444;
      display: inline-block;
      animation: recPulse 1.3s ease-in-out infinite;
    }
    .toast-banner {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2500;
      background: ${theme.glassBg};
      backdrop-filter: blur(22px) saturate(185%);
      -webkit-backdrop-filter: blur(22px) saturate(185%);
      color: ${theme.text};
      border: 1.5px solid ${theme.primary};
      box-shadow: ${theme.glassShadow};
      padding: 11px 20px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 9px;
      animation: toastSpring 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }

    .aura-layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
    .aura-orb-1 {
      position: absolute; top: -90px; left: -80px; width: 440px; height: 440px; border-radius: 50%;
      background: radial-gradient(circle, rgba(91, 70, 246, ${theme.isDark ? '0.22' : '0.13'}) 0%, transparent 70%);
      animation: auraFloatOne 12s ease-in-out infinite;
    }
    .aura-orb-2 {
      position: absolute; top: 140px; right: -100px; width: 480px; height: 480px; border-radius: 50%;
      background: radial-gradient(circle, rgba(236, 72, 153, ${theme.isDark ? '0.18' : '0.11'}) 0%, transparent 70%);
      animation: auraFloatTwo 15s ease-in-out infinite;
    }

    .screen-container {
      max-width: 1180px;
      margin: 0 auto;
      min-height: 100vh;
      position: relative;
      padding-bottom: 120px;
      z-index: 1;
    }
    .glass-card {
      background: ${theme.cardBg};
      backdrop-filter: blur(24px) saturate(180%);
      -webkit-backdrop-filter: blur(24px) saturate(180%);
      border: 1px solid ${theme.border};
      border-radius: 26px;
      box-shadow: 0 10px 30px rgba(30, 27, 75, 0.05);
      transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.28s ease, border-color 0.25s ease;
      position: relative;
      overflow: hidden;
    }
    .glass-card-interactive:hover {
      transform: translateY(-4px) scale(1.005);
      box-shadow: ${theme.glassShadow};
      border-color: ${theme.primary};
    }
    .hero-shimmer::after {
      content: "";
      position: absolute;
      top: 0; left: 0; width: 45%; height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.16), transparent);
      animation: cardShimmer 4.5s ease-in-out infinite;
      pointer-events: none;
    }

    .student-top-grid { display: grid; grid-template-columns: 1fr; gap: 18px; margin-bottom: 20px; }
    @media (min-width: 880px) { .student-top-grid { grid-template-columns: 1.22fr 0.78fr; gap: 22px; } }

    .tutor-console-grid { display: grid; grid-template-columns: 1fr; gap: 18px; margin-bottom: 20px; }
    @media (min-width: 920px) { .tutor-console-grid { grid-template-columns: 1.05fr 0.95fr; gap: 22px; align-items: start; } }

    .tutor-kpi-strip { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 20px; }
    @media (min-width: 760px) { .tutor-kpi-strip { grid-template-columns: repeat(4, 1fr); gap: 16px; } }

    .responsive-two-col { display: grid; grid-template-columns: 1fr; gap: 20px; }
    @media (min-width: 840px) { .responsive-two-col { grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; } }

    .cards-grid-2 { display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 760px) { .cards-grid-2 { grid-template-columns: repeat(2, 1fr); gap: 18px; } }

    .chat-responsive-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
    @media (min-width: 840px) { .chat-responsive-grid { grid-template-columns: 340px 1fr; gap: 20px; align-items: start; } }

    .input-field {
      width: 100%;
      padding: 12px 15px;
      border-radius: 15px;
      border: 1px solid ${theme.border};
      background: ${theme.inputBg};
      color: ${theme.text};
      font-family: inherit;
      font-size: 14px;
      outline: none;
      margin-bottom: 12px;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .input-field:focus { border-color: ${theme.primary}; box-shadow: 0 0 0 3.5px ${theme.primarySoft}; }

    .btn-primary {
      background: ${theme.heroGradient};
      color: #FFFFFF;
      border: none;
      border-radius: 15px;
      padding: 12px 18px;
      font-family: inherit;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 8px 22px rgba(91, 70, 246, 0.26);
      transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.22s ease;
    }
    .btn-primary:hover { transform: translateY(-2px) scale(1.015); box-shadow: 0 12px 26px rgba(91, 70, 246, 0.34); }
    .btn-primary:active { transform: scale(0.95); }

    .btn-soft {
      background: ${theme.primarySoft};
      color: ${theme.primary};
      border: none;
      border-radius: 14px;
      padding: 10px 15px;
      font-family: inherit;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .btn-soft:hover { transform: translateY(-1.5px) scale(1.015); }
    .btn-soft:active { transform: scale(0.95); }

    .ios27-nav-wrapper {
      position: fixed;
      bottom: 16px;
      left: 0;
      right: 0;
      z-index: 120;
      display: flex;
      justify-content: center;
      padding: 0 12px;
      pointer-events: none;
    }
    .nav-bar {
      pointer-events: auto;
      width: 100%;
      max-width: 620px;
      background: ${theme.glassBg};
      backdrop-filter: blur(28px) saturate(200%);
      -webkit-backdrop-filter: blur(28px) saturate(200%);
      border: 1px solid ${theme.glassBorder};
      box-shadow: ${theme.glassShadow};
      display: grid;
      padding: 8px 10px;
      border-radius: 34px;
      gap: 4px;
    }
    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      border: none;
      background: transparent;
      color: ${theme.subText};
      cursor: pointer;
      font-family: inherit;
      padding: 4px 2px;
      border-radius: 20px;
      transition: color 0.2s ease, transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .nav-item:hover { transform: translateY(-2px); }
    .nav-icon-pill {
      width: 44px;
      height: 32px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .nav-item.active .nav-icon-pill {
      background: ${theme.heroGradient};
      color: #FFFFFF;
      box-shadow: 0 8px 18px rgba(91, 70, 246, 0.34);
      transform: scale(1.08);
    }
    .nav-item.active { color: ${theme.primary}; }

    .checkbox {
      width: 22px; height: 22px;
      border: 2px solid ${theme.primary};
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; flex-shrink: 0;
      transition: transform 0.2s ease, background-color 0.2s ease;
    }
    .checkbox:hover { background: ${theme.primarySoft}; transform: scale(1.1); }

    .switch { position: relative; display: inline-block; width: 50px; height: 26px; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute; cursor: pointer; inset: 0;
      background-color: #CBD5E1; transition: 0.35s; border-radius: 34px;
    }
    .slider:before {
      position: absolute; content: ""; height: 20px; width: 20px;
      left: 3px; bottom: 3px; background-color: white; transition: 0.35s; border-radius: 50%;
    }
    input:checked + .slider { background: ${theme.heroGradient}; }
    input:checked + .slider:before { transform: translateX(24px); }

    .modal-overlay {
      position: fixed; inset: 0;
      background: rgba(10, 9, 20, 0.64);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      z-index: 1000;
      display: flex; align-items: center; justify-content: center;
      padding: 18px; overflow-y: auto;
    }
    .modal-content {
      background: ${theme.solidCard};
      color: ${theme.text};
      width: 100%;
      max-width: 560px;
      padding: 26px;
      border-radius: 30px;
      border: 1px solid ${theme.border};
      box-shadow: 0 28px 64px rgba(15, 23, 42, 0.36);
      animation: modalSpring 0.38s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      max-height: 92vh;
      overflow-y: auto;
    }
  `}</style>
);

const formatTime = (timeStr: string) => {
  if (!timeStr) return '';
  const [hour, minute] = timeStr.split(':');
  const h = parseInt(hour, 10);
  if (Number.isNaN(h)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${minute} ${ampm}`;
};

// ============================================================================
// 2. PRO SUBSCRIPTION & GCASH / MAYA 4-STEP CHECKOUT MODAL
// ============================================================================

export interface ProReceipt {
  referenceNo: string;
  planName: string;
  amount: string;
  provider: 'GCash' | 'Maya';
  mobileNumber: string;
  accountName: string;
  paidAt: string;
}

const ProSubscriptionModal = ({
  isOpen,
  onClose,
  isPro,
  existingReceipt,
  studentName,
  onUpgradeSuccess,
  theme,
}: {
  isOpen: boolean;
  onClose: () => void;
  isPro: boolean;
  existingReceipt: ProReceipt | null;
  studentName: string;
  onUpgradeSuccess: (receipt: ProReceipt) => void;
  theme: AppTheme;
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(isPro ? 4 : 1);
  const [billingCycle, setBillingCycle] = useState<'cram' | 'monthly' | 'annual'>('cram');
  const [provider, setProvider] = useState<'GCash' | 'Maya'>('GCash');
  const [mobileNumber, setMobileNumber] = useState('0917 842 9104');
  const [accountName, setAccountName] = useState(studentName || 'Ike Lanzaderas');
  const [otp, setOtp] = useState('');
  const [mpin, setMpin] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<ProReceipt | null>(existingReceipt);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setProcessing(false);
      if (isPro && existingReceipt) {
        setReceipt(existingReceipt);
        setStep(4);
      } else {
        setStep(1);
        setOtp('');
        setMpin('');
      }
    }
  }, [isOpen, isPro, existingReceipt]);

  if (!isOpen) return null;

  const planDetails = {
    cram: { amount: '₱49.00', short: '₱49 / 7 days', title: '7-Day Finals Cram Pass (One-Time)' },
    monthly: { amount: '₱149.00', short: '₱149 / mo', title: 'StudyMate Pro Monthly' },
    annual: { amount: '₱1,199.00', short: '₱1,199 / yr', title: 'StudyMate Pro Annual (Save 33%)' },
  }[billingCycle];

  const handleProceedToOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const digits = mobileNumber.replace(/\D/g, '');
    if (digits.length < 10 || !digits.startsWith('09')) {
      setError('Please enter a valid Philippine mobile number starting with 09.');
      return;
    }
    if (!accountName.trim()) {
      setError('Please enter your e-wallet account name.');
      return;
    }
    soundFX.playSwitch();
    setStep(3);
  };

  const handleAuthorizePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (otp.trim().length !== 6) {
      setError('Please enter the 6-digit SMS verification code.');
      return;
    }
    if (mpin.trim().length !== 4) {
      setError(`Please enter your 4-digit ${provider} MPIN.`);
      return;
    }
    soundFX.playTap();
    setProcessing(true);

    setTimeout(() => {
      const prefix = provider === 'GCash' ? 'GC' : 'MY';
      const randomNum = Math.floor(100000 + Math.random() * 900000);
      const newReceipt: ProReceipt = {
        referenceNo: `SM-${prefix}-2026-${randomNum}`,
        planName: planDetails.title,
        amount: planDetails.amount,
        provider,
        mobileNumber,
        accountName: accountName.trim(),
        paidAt: new Date().toLocaleString('en-PH', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setProcessing(false);
      setReceipt(newReceipt);
      setStep(4);
      onUpgradeSuccess(newReceipt);
    }, 1150);
  };

  const stepLabels = ['1. Plan', '2. Wallet', '3. Verify', '4. Receipt'];

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '580px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <span
            style={{
              background: theme.heroGradient,
              color: '#FFFFFF',
              padding: '5px 11px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <Icons.Crown />
            <span>STUDYMATE PRO</span>
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.subText }}>
            <Icons.Close />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '6px',
            background: theme.bg,
            padding: '6px',
            borderRadius: '14px',
            marginBottom: '18px',
            border: `1px solid ${theme.border}`,
          }}
        >
          {stepLabels.map((lbl, i) => {
            const num = (i + 1) as 1 | 2 | 3 | 4;
            const active = step === num;
            const done = step > num;
            return (
              <div
                key={lbl}
                style={{
                  textAlign: 'center',
                  padding: '6px 4px',
                  borderRadius: '10px',
                  fontSize: '11px',
                  fontWeight: 800,
                  background: active ? theme.heroGradient : done ? theme.primarySoft : 'transparent',
                  color: active ? '#FFFFFF' : done ? theme.primary : theme.subText,
                }}
              >
                {lbl}
              </div>
            );
          })}
        </div>

        {step === 1 && (
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '21px', fontWeight: 800 }}>Unlock Unlimited AI Studio &amp; Perks</h3>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: theme.subText }}>
              Remove Basic limits on Lecture-to-Exam uploads and 3D Flashcards, plus get 15% off tutor fees.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
              {[
                { key: 'cram', label: '7-Day Cram Pass', price: '₱49', tag: 'ONE-TIME' },
                { key: 'monthly', label: 'Pro Monthly', price: '₱149/mo', tag: 'POPULAR' },
                { key: 'annual', label: 'Pro Annual', price: '₱1,199/yr', tag: 'SAVE 33%' },
              ].map((opt) => {
                const selected = billingCycle === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      soundFX.playTap();
                      setBillingCycle(opt.key as 'cram' | 'monthly' | 'annual');
                    }}
                    style={{
                      padding: '11px 8px',
                      borderRadius: '15px',
                      border: selected ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                      background: selected ? theme.primarySoft : theme.bg,
                      color: theme.text,
                      fontFamily: 'inherit',
                      cursor: 'pointer',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '9px', fontWeight: 800, color: theme.primary }}>{opt.tag}</div>
                    <div style={{ fontSize: '14px', fontWeight: 800, marginTop: '2px' }}>{opt.price}</div>
                    <div style={{ fontSize: '11px', color: theme.subText, marginTop: '1px' }}>{opt.label}</div>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: '12px', marginBottom: '18px' }}>
              <div style={{ background: theme.bg, padding: '15px', borderRadius: '20px', border: `1px solid ${theme.border}` }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: theme.subText }}>BASIC (FREE)</div>
                <div style={{ fontSize: '22px', fontWeight: 800, margin: '4px 0 10px' }}>₱0</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '12px', color: theme.subText }}>
                  <div>• Max 3 Lecture-to-Exam files</div>
                  <div>• Max 5 custom 3D flashcards</div>
                  <div>• Up to 2 active tutor bookings</div>
                  <div>• 25-min Pomodoro focus timer</div>
                </div>
              </div>

              <div style={{ background: theme.primarySoft, padding: '15px', borderRadius: '20px', border: `2px solid ${theme.primary}` }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: theme.primary }}>STUDYMATE PRO</div>
                <div style={{ fontSize: '22px', fontWeight: 800, margin: '4px 0 10px' }}>{planDetails.short}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '12px', fontWeight: 600 }}>
                  <div>• Unlimited Lecture-to-Exam file uploads</div>
                  <div>• Unlimited 3D Flashcards + AI Deck Builder</div>
                  <div>• Unlimited bookings + 15% off session fees</div>
                  <div>• 15-min Priority Tutor Matching SLA</div>
                  <div>• Whiteboard PNG Export &amp; 45m Focus Sprint</div>
                </div>
              </div>
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', padding: '14px' }}
              onClick={() => {
                soundFX.playSwitch();
                setStep(2);
              }}
            >
              Continue to GCash / Maya Checkout ({planDetails.amount})
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleProceedToOtp}>
            <h3 style={{ margin: '0 0 4px', fontSize: '20px', fontWeight: 800 }}>Select E-Wallet Payment</h3>
            <p style={{ margin: '0 0 14px', fontSize: '13px', color: theme.subText }}>Instant activation via GCash or Maya.</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              {(['GCash', 'Maya'] as const).map((wallet) => (
                <button
                  key={wallet}
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    setProvider(wallet);
                  }}
                  style={{
                    padding: '15px',
                    borderRadius: '18px',
                    border: provider === wallet ? `2.5px solid ${wallet === 'GCash' ? '#007DFE' : '#00B463'}` : `1px solid ${theme.border}`,
                    background: provider === wallet ? (wallet === 'GCash' ? 'rgba(0,125,254,0.10)' : 'rgba(0,180,99,0.10)') : theme.bg,
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '8px',
                        background: wallet === 'GCash' ? '#007DFE' : '#0F172A',
                        color: wallet === 'GCash' ? '#FFFFFF' : '#00E079',
                        fontWeight: 900,
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {wallet[0]}
                    </div>
                    <span style={{ fontWeight: 800, fontSize: '15px', color: theme.text }}>{wallet}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: theme.subText, marginTop: '6px' }}>Instant Wallet Pay</div>
                </button>
              ))}
            </div>

            {error && <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '9px 12px', borderRadius: '11px', fontSize: '12px', fontWeight: 600, marginBottom: '10px' }}>{error}</div>}

            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>{provider.toUpperCase()} MOBILE NUMBER</label>
            <input className="input-field" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} />

            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>ACCOUNT HOLDER NAME</label>
            <input className="input-field" value={accountName} onChange={(e) => setAccountName(e.target.value)} />

            <div style={{ display: 'grid', gridTemplateColumns: '0.45fr 1fr', gap: '10px', marginTop: '4px' }}>
              <button type="button" className="btn-soft" onClick={() => setStep(1)}>Back</button>
              <button type="submit" className="btn-primary">Send {provider} OTP ({planDetails.amount})</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleAuthorizePayment}>
            <div
              style={{
                background: provider === 'GCash' ? 'rgba(0, 125, 254, 0.10)' : 'rgba(0, 180, 99, 0.10)',
                border: `1px solid ${provider === 'GCash' ? '#007DFE' : '#00B463'}`,
                padding: '14px 16px',
                borderRadius: '18px',
                marginBottom: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: 800, color: provider === 'GCash' ? '#007DFE' : '#00B463' }}>{provider.toUpperCase()} SECURE CHECKOUT</div>
                <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '2px' }}>{mobileNumber}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: theme.subText }}>Amount Due</div>
                <div style={{ fontSize: '18px', fontWeight: 800 }}>{planDetails.amount}</div>
              </div>
            </div>

            {error && <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '9px 12px', borderRadius: '11px', fontSize: '12px', fontWeight: 600, marginBottom: '10px' }}>{error}</div>}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>6-DIGIT SMS OTP CODE</label>
              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  setOtp('482910');
                  setMpin('1234');
                }}
                style={{ background: 'none', border: 'none', color: theme.primary, fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}
              >
                Auto-Fill Demo OTP &amp; MPIN
              </button>
            </div>
            <input className="input-field" maxLength={6} placeholder="482910" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />

            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>4-DIGIT {provider.toUpperCase()} MPIN</label>
            <input type="password" className="input-field" maxLength={4} placeholder="••••" value={mpin} onChange={(e) => setMpin(e.target.value.replace(/\D/g, ''))} />

            <div style={{ display: 'grid', gridTemplateColumns: '0.45fr 1fr', gap: '10px', marginTop: '4px' }}>
              <button type="button" className="btn-soft" disabled={processing} onClick={() => setStep(2)}>Back</button>
              <button type="submit" className="btn-primary" disabled={processing}>{processing ? 'Authorizing...' : `Pay ${planDetails.amount} Now`}</button>
            </div>
          </form>
        )}

        {step === 4 && receipt && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: theme.heroGradient, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <Icons.ShieldCheck />
            </div>
            <h3 style={{ margin: '0 0 4px', fontSize: '21px', fontWeight: 800 }}>StudyMate Pro Active</h3>
            <p style={{ margin: '0 0 16px', fontSize: '13px', color: theme.subText }}>Unlimited AI Studio &amp; 15% fee discounts unlocked.</p>
            <div style={{ background: theme.bg, padding: '16px', borderRadius: '20px', border: `1px solid ${theme.border}`, textAlign: 'left', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '9px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: theme.subText }}>Reference No.</span><span style={{ fontWeight: 800, color: theme.primary }}>{receipt.referenceNo}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: theme.subText }}>Subscription</span><span style={{ fontWeight: 700 }}>{receipt.planName}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: theme.subText }}>Payment Method</span><span style={{ fontWeight: 700 }}>{receipt.provider} ({receipt.mobileNumber})</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: theme.subText }}>Amount Paid</span><span style={{ fontWeight: 800 }}>{receipt.amount}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: theme.subText }}>Date &amp; Time</span><span style={{ fontWeight: 600 }}>{receipt.paidAt}</span></div>
            </div>
            <button className="btn-primary" style={{ width: '100%', padding: '13px' }} onClick={onClose}>Return to Workspace</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 3. AUTHENTICATION & STUDENT DASHBOARD
// ============================================================================

interface StoredUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'student' | 'tutor';
  school: string;
  specialty?: string;
  avatarUrl?: string;
}

const AuthView = ({ onAuthenticated, theme }: { onAuthenticated: (user: StoredUser, isNew: boolean) => void; theme: AppTheme }) => {
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [role, setRole] = useState<'student' | 'tutor'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [school, setSchool] = useState('');
  const [specialty, setSpecialty] = useState('Data Structures & React Engineering');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    let users: StoredUser[] = [];
    try {
      users = JSON.parse(localStorage.getItem('studymate_registered_users_v7') || '[]');
    } catch {}

    if (authMode === 'login') {
      const found = users.find((u) => u.email === cleanEmail && u.password === password);
      if (!found) {
        setError('Account not found. Create an account or use a 1-Click Demo button above.');
        return;
      }
      onAuthenticated(found, false);
    } else {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      const newUser: StoredUser = {
        id: Date.now().toString(),
        name: name.trim(),
        email: cleanEmail,
        password,
        role,
        school: school.trim() || 'StudyMate University',
        specialty: role === 'tutor' ? specialty.trim() : undefined,
      };
      try {
        localStorage.setItem('studymate_registered_users_v7', JSON.stringify([...users.filter((u) => u.email !== cleanEmail), newUser]));
      } catch {}
      onAuthenticated(newUser, true);
    }
  };

  const launchDemo = (demoRole: 'student' | 'tutor') => {
    soundFX.playSwitch();
    onAuthenticated(
      demoRole === 'student'
        ? { id: 'demo-student', name: 'Ike Lanzaderas', email: 'ike.student@university.edu', password: 'demo', role: 'student', school: 'StudyMate University' }
        : { id: 'demo-tutor', name: 'Ike Lanzaderas', email: 'ike.tutor@university.edu', password: 'demo', role: 'tutor', school: 'StudyMate University', specialty: 'Data Structures & React' },
      false
    );
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', position: 'relative', zIndex: 2 }}>
      <div className="glass-card stagger-1" style={{ width: '100%', maxWidth: '500px', padding: '32px 26px' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <StudyMateLogo size={48} showText={true} animated={true} darkText={theme.isDark} />
          <p style={{ margin: '10px 0 0', fontSize: '13px', color: theme.subText }}>
            Peer Mentorship, 3D Recall Drills &amp; AI Exam Preparation
          </p>
        </div>

        <div style={{ background: theme.bg, padding: '12px', borderRadius: '18px', border: `1px solid ${theme.border}`, marginBottom: '18px' }}>
          <div style={{ fontSize: '11px', fontWeight: 800, color: theme.subText, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', textAlign: 'center' }}>
            1-Click Demo Workspace
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button type="button" onClick={() => launchDemo('student')} className="btn-primary" style={{ padding: '11px 12px', fontSize: '12px' }}>Enter as Student</button>
            <button type="button" onClick={() => launchDemo('tutor')} className="btn-soft" style={{ padding: '11px 12px', fontSize: '12px' }}>Enter as Tutor</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', background: theme.bg, padding: '4px', borderRadius: '15px', marginBottom: '16px', border: `1px solid ${theme.border}` }}>
          {(['signup', 'login'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                soundFX.playTap();
                setAuthMode(m);
                setError('');
              }}
              style={{
                padding: '9px',
                borderRadius: '11px',
                border: 'none',
                fontFamily: 'inherit',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                background: authMode === m ? theme.solidCard : 'transparent',
                color: authMode === m ? theme.text : theme.subText,
              }}
            >
              {m === 'signup' ? 'Create Account' : 'Log In'}
            </button>
          ))}
        </div>

        {error && <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '10px 14px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, marginBottom: '12px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {authMode === 'signup' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                {(['student', 'tutor'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    style={{
                      padding: '11px',
                      borderRadius: '15px',
                      border: role === r ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                      background: role === r ? theme.primarySoft : theme.inputBg,
                      color: theme.text,
                      fontFamily: 'inherit',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ color: theme.primary, fontWeight: 800, textTransform: 'capitalize' }}>{r}</div>
                    <div style={{ fontSize: '10px', color: theme.subText }}>{r === 'student' ? 'Basic or Pro' : 'Teaching Console'}</div>
                  </button>
                ))}
              </div>
              <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>FULL NAME</label>
              <input className="input-field" placeholder="Ike Lanzaderas" value={name} onChange={(e) => setName(e.target.value)} />
            </>
          )}
          <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>UNIVERSITY EMAIL</label>
          <input type="email" className="input-field" placeholder="name@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>PASSWORD</label>
          <input type="password" className="input-field" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {authMode === 'signup' && role === 'tutor' && (
            <>
              <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>SUBJECTS YOU TEACH</label>
              <input className="input-field" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
            </>
          )}
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '13px' }}>
            {authMode === 'login' ? 'Sign In' : `Create ${role === 'student' ? 'Student' : 'Tutor'} Account`}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- STUDENT LEARN DASHBOARD (CLEANED SUBTITLE + AI STUDIO LAUNCHPAD) ---
const StudentLearnView = ({
  tasks,
  onComplete,
  onDelete,
  onEdit,
  onOpenNewTask,
  onQuickCreateTask,
  onNavigate,
  onLaunchRoom,
  onSwitchDemoRole,
  isDemo,
  isPro,
  onOpenProModal,
  soundEnabled,
  onToggleSound,
  profile,
  theme,
  completedCount,
}: any) => {
  const [presetMins, setPresetMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [ambientVol, setAmbientVol] = useState(0.35);
  const [scratchpad, setScratchpad] = useState('');

  useEffect(() => {
    if (!timerRunning) return;
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [timerRunning]);

  useEffect(() => {
    return () => soundFX.toggleAmbient(false);
  }, []);

  const selectPreset = (m: number, proOnly = false) => {
    if (proOnly && !isPro) {
      soundFX.playTap();
      onOpenProModal();
      return;
    }
    soundFX.playTap();
    setTimerRunning(false);
    setPresetMins(m);
    setSecondsLeft(m * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const timerPct = Math.round(((presetMins * 60 - secondsLeft) / (presetMins * 60)) * 100);
  const nextSession = tasks[0] || null;

  return (
    <div style={{ padding: '20px' }}>
      <header className="stagger-1" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <StudyMateLogo size={42} showText={false} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h1 style={{ margin: 0, fontSize: '23px', fontWeight: 800 }}>Hi, {profile.name || 'Scholar'}</h1>
              <button
                onClick={() => {
                  soundFX.playTap();
                  onOpenProModal();
                }}
                style={{
                  background: isPro ? theme.heroGradient : theme.primarySoft,
                  color: isPro ? '#FFFFFF' : theme.primary,
                  border: isPro ? 'none' : `1px solid ${theme.primary}`,
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '4px 11px',
                  borderRadius: '999px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                }}
              >
                {isPro && <Icons.Crown />}
                <span>{isPro ? 'StudyMate Pro' : 'Basic Free • Try ₱49 Cram Pass'}</span>
              </button>
            </div>
            <p style={{ margin: '3px 0 0', fontSize: '13px', fontWeight: 600, color: theme.primary }}>
              Ready your battle — every focused block sharpens your edge.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button onClick={onToggleSound} className="btn-soft" style={{ padding: '9px 12px' }}>
            {soundEnabled ? <Icons.VolumeOn /> : <Icons.VolumeOff />}
          </button>
          {isDemo && (
            <button onClick={onSwitchDemoRole} className="btn-soft" style={{ fontSize: '12px' }}>
              <Icons.Repeat />
              <span>Tutor View</span>
            </button>
          )}
          <button onClick={onOpenNewTask} className="btn-primary">
            <Icons.Plus />
            <span>Add Task</span>
          </button>
        </div>
      </header>

      {/* Top Row: Priority Session Hero + Deep Focus Timer */}
      <div className="student-top-grid stagger-2">
        <div
          className="hero-shimmer"
          style={{
            background: theme.heroGradient,
            padding: '26px',
            borderRadius: '28px',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 18px 38px rgba(91, 70, 246, 0.28)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div>
            <span style={{ background: 'rgba(255,255,255,0.18)', padding: '5px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
              <Icons.Studio />
              <span>Next Battle Plan</span>
            </span>

            {nextSession ? (
              <>
                <h2 style={{ margin: '0 0 8px', fontSize: '23px', fontWeight: 800 }}>{nextSession.title}</h2>
                <p style={{ margin: '0 0 18px', fontSize: '13px', opacity: 0.9 }}>
                  {nextSession.category} • {nextSession.deadline} at {formatTime(nextSession.time)}
                </p>
              </>
            ) : (
              <>
                <h2 style={{ margin: '0 0 8px', fontSize: '22px', fontWeight: 800 }}>Arena Clear — Ready for Your Next Drill</h2>
                <p style={{ margin: '0 0 18px', fontSize: '13px', opacity: 0.9 }}>
                  Launch the AI Study Studio to drill 3D flashcards or generate a mock exam from your lecture files.
                </p>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {nextSession ? (
              <>
                <button
                  onClick={() => onLaunchRoom(nextSession)}
                  style={{ background: '#FFFFFF', color: '#1E1B4B', border: 'none', padding: '11px 18px', borderRadius: '14px', fontFamily: 'inherit', fontWeight: 700, fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
                >
                  <Icons.Video />
                  <span>Open Whiteboard Room</span>
                </button>
                <button
                  onClick={() => onComplete(nextSession.id)}
                  style={{ background: 'rgba(255,255,255,0.18)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.32)', padding: '11px 16px', borderRadius: '14px', fontFamily: 'inherit', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
                >
                  Mark Complete
                </button>
              </>
            ) : (
              <button
                onClick={() => onNavigate('studio')}
                style={{ background: '#FFFFFF', color: '#1E1B4B', border: 'none', padding: '11px 18px', borderRadius: '14px', fontFamily: 'inherit', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
              >
                Open AI Study Studio
              </button>
            )}
          </div>
        </div>

        {/* Deep Focus Timer */}
        <div className="glass-card glass-card-interactive" style={{ padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={() => selectPreset(25, false)} style={{ flex: 1, padding: '6px 4px', borderRadius: '10px', border: 'none', fontFamily: 'inherit', fontSize: '11px', fontWeight: 700, cursor: 'pointer', background: presetMins === 25 ? theme.primarySoft : theme.bg, color: presetMins === 25 ? theme.primary : theme.subText }}>
              25m Focus
            </button>
            <button onClick={() => selectPreset(45, true)} style={{ flex: 1, padding: '6px 4px', borderRadius: '10px', border: 'none', fontFamily: 'inherit', fontSize: '11px', fontWeight: 700, cursor: 'pointer', background: presetMins === 45 ? theme.primarySoft : theme.bg, color: presetMins === 45 ? theme.primary : theme.subText, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
              {!isPro && <Icons.Lock />}
              <span>45m Pro</span>
            </button>
            <button onClick={() => selectPreset(5, false)} style={{ flex: 1, padding: '6px 4px', borderRadius: '10px', border: 'none', fontFamily: 'inherit', fontSize: '11px', fontWeight: 700, cursor: 'pointer', background: presetMins === 5 ? theme.primarySoft : theme.bg, color: presetMins === 5 ? theme.primary : theme.subText }}>
              5m Break
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 800 }}>Deep Focus</h3>
              <p style={{ margin: '0 0 10px', fontSize: '12px', color: theme.subText }}>{completedCount} blocks completed</p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => { soundFX.playTap(); setTimerRunning(!timerRunning); }} className="btn-primary" style={{ padding: '8px 14px', fontSize: '12px' }}>
                  {timerRunning ? 'Pause' : 'Start'}
                </button>
                <button onClick={() => selectPreset(presetMins, false)} className="btn-soft" style={{ padding: '8px 12px', fontSize: '12px' }}>
                  Reset
                </button>
              </div>
            </div>
            <CircularProgressRing percent={timerPct} size={86} stroke={8} color={theme.primary} trackColor={theme.primarySoft} label={`${mins}:${secs}`} subLabel="TIMER" />
          </div>

          <div style={{ background: theme.bg, padding: '9px 12px', borderRadius: '13px', border: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                const next = !ambientOn;
                setAmbientOn(next);
                soundFX.toggleAmbient(next, ambientVol);
              }}
              style={{
                background: ambientOn ? theme.heroGradient : theme.primarySoft,
                color: ambientOn ? '#FFFFFF' : theme.primary,
                border: 'none',
                borderRadius: '9px',
                padding: '5px 10px',
                fontFamily: 'inherit',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Icons.CloudRain />
              <span>{ambientOn ? 'Rain Ambience On' : 'Focus Rain Sound'}</span>
            </button>
            <input
              type="range"
              min={0.05}
              max={0.8}
              step={0.05}
              value={ambientVol}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setAmbientVol(v);
                soundFX.setAmbientVolume(v);
              }}
              style={{ width: '90px', accentColor: theme.primary }}
            />
          </div>
        </div>
      </div>

      {/* Dedicated AI Studio Banner Launchpad */}
      <div
        className="glass-card glass-card-interactive stagger-2"
        onClick={() => onNavigate('studio')}
        style={{
          padding: '20px 24px',
          marginBottom: '20px',
          cursor: 'pointer',
          border: `1.5px solid ${theme.primary}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: 46, height: 46, borderRadius: '15px', background: theme.heroGradient, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icons.Studio />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 800 }}>AI Study Studio — Full-Screen Exam &amp; Flashcard Arena</h3>
              <span style={{ background: theme.primarySoft, color: theme.primary, fontSize: '10px', fontWeight: 800, padding: '3px 9px', borderRadius: '999px' }}>
                {isPro ? 'UNLIMITED PRO' : 'BASIC: 5 CARDS / 3 FILES'}
              </span>
            </div>
            <p style={{ margin: '3px 0 0', fontSize: '12px', color: theme.subText }}>
              Build custom 3D flashcard decks with timed shuffle drills, or convert lecture handouts into Gizmo-style mock exams.
            </p>
          </div>
        </div>
        <button type="button" className="btn-primary">Launch AI Studio</button>
      </div>

      {/* Study Checklist & Quick Scratchpad */}
      <div className="responsive-two-col stagger-3">
        <div className="glass-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>My Study Checklist</h3>
            <span style={{ fontSize: '11px', fontWeight: 700, color: theme.primary }}>{tasks.length} Active</span>
          </div>

          {tasks.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {tasks.map((t: Task) => (
                <div key={t.id} style={{ background: theme.bg, padding: '13px 15px', borderRadius: '17px', border: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="checkbox" onClick={() => onComplete(t.id)} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>{t.title}</div>
                    <div style={{ fontSize: '11px', color: theme.subText }}>{t.category} • {t.deadline} ({formatTime(t.time)})</div>
                  </div>
                  <div onClick={() => onEdit(t)} style={{ cursor: 'pointer', color: theme.subText }}><Icons.Edit /></div>
                  <div onClick={() => onDelete(t.id)} style={{ cursor: 'pointer' }}><Icons.Trash /></div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '13px', color: theme.subText }}>All study tasks complete.</p>
          )}
        </div>

        <div className="glass-card" style={{ padding: '22px' }}>
          <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 800 }}>Quick Study Scratchpad</h3>
          <p style={{ margin: '0 0 12px', fontSize: '12px', color: theme.subText }}>Capture formulas or exam topics directly into your priority queue.</p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              className="input-field"
              style={{ marginBottom: 0 }}
              placeholder="e.g. Review AVL tree double rotations..."
              value={scratchpad}
              onChange={(e) => setScratchpad(e.target.value)}
            />
            <button
              className="btn-primary"
              onClick={() => {
                if (!scratchpad.trim()) return;
                onQuickCreateTask(scratchpad.trim());
                setScratchpad('');
              }}
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. DEDICATED FULL-SCREEN AI STUDIO (3D FLASHCARD DRILL + GIZMO/QUIZLET EXAM)
// ============================================================================

interface FlashcardItem {
  id: string;
  q: string;
  a: string;
}

interface ExamQuestionItem {
  q: string;
  options: string[];
  answerIdx: number;
  explanation: string;
}

const AIStudioView = ({
  isPro,
  onOpenProModal,
  onNotify,
  theme,
}: {
  isPro: boolean;
  onOpenProModal: () => void;
  onNotify: (msg: string) => void;
  theme: AppTheme;
}) => {
  const [studioMode, setStudioMode] = useState<'flashcards' | 'exam'>('flashcards');

  // --- A. 3D FLASHCARD BUILDER & 1-BY-1 TIMED DRILL STATE ---
  const BASIC_CARD_LIMIT = 5;
  const [deck, setDeck] = useState<FlashcardItem[]>([
    { id: 'fc-1', q: 'What is the average time complexity of searching a balanced Binary Search Tree?', a: 'O(log n), because each comparison eliminates half of the remaining subtree.' },
    { id: 'fc-2', q: 'Which traversal visits BST nodes in ascending sorted order?', a: 'In-order Traversal (Left Subtree -> Root -> Right Subtree).' },
    { id: 'fc-3', q: 'What rotation resolves a Left-Left imbalance in an AVL Tree?', a: 'A single Right Rotation around the unbalanced ancestor node.' },
  ]);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [aiTopic, setAiTopic] = useState('');

  // Drill Mode State (1-by-1 sequence, shuffle, timer, correct score)
  const [drillActive, setDrillActive] = useState(false);
  const [drillCards, setDrillCards] = useState<FlashcardItem[]>([]);
  const [drillIdx, setDrillIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [drillSeconds, setDrillSeconds] = useState(0);
  const [drillFinished, setDrillFinished] = useState(false);

  useEffect(() => {
    if (!drillActive || drillFinished) return;
    const interval = setInterval(() => setDrillSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [drillActive, drillFinished]);

  const handleAddCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;
    if (!isPro && deck.length >= BASIC_CARD_LIMIT) {
      soundFX.playTap();
      onOpenProModal();
      onNotify(`Basic plan allows up to ${BASIC_CARD_LIMIT} flashcards. Upgrade to Pro for unlimited cards!`);
      return;
    }
    soundFX.playSuccess();
    setDeck((prev) => [...prev, { id: Date.now().toString(), q: newFront.trim(), a: newBack.trim() }]);
    setNewFront('');
    setNewBack('');
    onNotify('Added card to your 3D study deck');
  };

  const handleProAiGenerateCards = () => {
    if (!isPro) {
      soundFX.playTap();
      onOpenProModal();
      return;
    }
    const topic = aiTopic.trim() || 'Dynamic Programming';
    soundFX.playSuccess();
    setDeck((prev) => [
      ...prev,
      { id: `${Date.now()}-1`, q: `${topic}: Core Principle`, a: `Decomposes complex problems into overlapping subproblems and caches optimal sub-solutions.` },
      { id: `${Date.now()}-2`, q: `${topic}: Time vs Space Tradeoff`, a: `Uses O(n) memoization table space to reduce exponential O(2^n) recursion to polynomial time.` },
    ]);
    setAiTopic('');
    onNotify(`Pro AI added 2 cards on ${topic}`);
  };

  const startFlashcardDrill = (shuffleDeck = false) => {
    if (deck.length === 0) return;
    soundFX.playSwitch();
    const list = [...deck];
    if (shuffleDeck) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    setDrillCards(list);
    setDrillIdx(0);
    setIsFlipped(false);
    setCorrectCount(0);
    setMissedCount(0);
    setDrillSeconds(0);
    setDrillFinished(false);
    setDrillActive(true);
  };

  const handleShuffleActiveDrill = () => {
    soundFX.playSwitch();
    const shuffled = [...drillCards];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setDrillCards(shuffled);
    setDrillIdx(0);
    setIsFlipped(false);
    onNotify('Deck shuffled');
  };

  const recordDrillAnswer = (wasCorrect: boolean) => {
    if (wasCorrect) {
      soundFX.playSuccess();
      setCorrectCount((c) => c + 1);
    } else {
      soundFX.playTap();
      setMissedCount((m) => m + 1);
    }

    if (drillIdx + 1 >= drillCards.length) {
      setDrillFinished(true);
    } else {
      setIsFlipped(false);
      setDrillIdx((i) => i + 1);
    }
  };

  // --- B. GIZMO / QUIZLET-STYLE LECTURE-TO-AI EXAM STATE ---
  const BASIC_FILE_LIMIT = 3;
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: string }[]>([
    { name: 'Lecture_05_Trees_and_Graphs.pdf', size: '1.4 MB' },
  ]);
  const [lectureNotes, setLectureNotes] = useState(
    'Lecture 5: Graph Traversals & Shortest Paths — Breadth-First Search (BFS) explores level-by-level using a FIFO queue in O(V + E) time, guaranteeing shortest paths in unweighted graphs.'
  );
  const [examQuestions, setExamQuestions] = useState<ExamQuestionItem[]>([
    {
      q: 'Which data structure powers Breadth-First Search (BFS) to guarantee level-by-level traversal?',
      options: ['Priority Min-Heap', 'First-In First-Out (FIFO) Queue', 'Last-In First-Out (LIFO) Stack', 'Disjoint Set Union'],
      answerIdx: 1,
      explanation: 'BFS enqueues unvisited neighbors in FIFO order, discovering vertices at distance k before distance k + 1.',
    },
    {
      q: 'What is the asymptotic time complexity of BFS on a graph represented with an adjacency list?',
      options: ['O(V^2)', 'O(V log V)', 'O(V + E)', 'O(E log V)'],
      answerIdx: 2,
      explanation: 'Every vertex V is enqueued at most once and every edge E is inspected once, yielding O(V + E).',
    },
    {
      q: 'When does BFS guarantee finding the true shortest path between two nodes?',
      options: ['When all edge weights are equal or unweighted', 'When edges contain negative cycles', 'Only on complete binary trees', 'Whenever DFS fails'],
      answerIdx: 0,
      explanation: 'For weighted graphs with varying positive weights, Dijkstra’s algorithm is required instead of plain BFS.',
    },
  ]);
  const [currentExamIdx, setCurrentExamIdx] = useState(0);
  const [examAnswers, setExamAnswers] = useState<{ [qIdx: number]: number }>({});
  const examFileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadLectureFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isPro && uploadedFiles.length >= BASIC_FILE_LIMIT) {
      soundFX.playTap();
      onOpenProModal();
      onNotify(`Basic mode is limited to ${BASIC_FILE_LIMIT} lecture files. Upgrade to Pro for unlimited uploads!`);
      e.target.value = '';
      return;
    }

    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    setUploadedFiles((prev) => [...prev, { name: file.name, size: sizeLabel }]);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.trim()) {
        setLectureNotes(reader.result.slice(0, 800));
      }
    };
    reader.readAsText(file);

    soundFX.playSuccess();
    onNotify(`Uploaded "${file.name}" (${!isPro ? `${uploadedFiles.length + 1}/${BASIC_FILE_LIMIT} Basic limit` : 'Unlimited Pro'})`);
    e.target.value = '';
  };

  const handleSynthesizeExam = () => {
    soundFX.playSuccess();
    const sourceLabel = uploadedFiles[uploadedFiles.length - 1]?.name.replace(/\.[^/.]+$/, '') || 'Uploaded Lecture';
    setCurrentExamIdx(0);
    setExamAnswers({});
    setExamQuestions([
      {
        q: `[${sourceLabel}] Which core mechanism eliminates redundant state recomputation during exam problems?`,
        options: [
          'Memoization and optimal substructure caching',
          'Brute-force nested loops without pruning',
          'Randomizing base-case termination checks',
          'Sorting inputs on every recursive step',
        ],
        answerIdx: 0,
        explanation: 'Caching solved subproblems converts overlapping exponential trees into linear state lookups.',
      },
      {
        q: `[${sourceLabel}] Before submitting a proof or algorithm trace, what invariant must be verified first?`,
        options: [
          'Only cosmetic formatting',
          'Base-case correctness, boundary limits, and worst-case Big-O bounds',
          'Compiler warning flags',
          'Single happy-path sample input only',
        ],
        answerIdx: 1,
        explanation: 'University grading rubrics specifically test edge cases and tight asymptotic bounds.',
      },
      {
        q: `[${sourceLabel}] Which active-recall technique yields the highest retention 24 hours before finals?`,
        options: [
          'Passive re-reading of highlighted slides',
          'Timed self-testing with immediate error analysis',
          'Copying definitions verbatim without testing',
          'Skipping practice questions',
        ],
        answerIdx: 1,
        explanation: 'Retrieval practice strengthens memory pathways far more effectively than passive review.',
      },
    ]);
    onNotify('Generated interactive Gizmo-style Mock Exam');
  };

  const drillMins = String(Math.floor(drillSeconds / 60)).padStart(2, '0');
  const drillSecs = String(drillSeconds % 60).padStart(2, '0');
  const examScore = Object.entries(examAnswers).filter(([idx, ans]) => examQuestions[Number(idx)]?.answerIdx === ans).length;

  return (
    <div style={{ padding: '20px' }}>
      {/* Big Studio Header */}
      <div className="stagger-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 800 }}>AI Study Studio</h1>
            <span style={{ background: isPro ? theme.heroGradient : theme.primarySoft, color: isPro ? '#FFFFFF' : theme.primary, fontSize: '11px', fontWeight: 800, padding: '4px 12px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              {isPro ? <Icons.Crown /> : <Icons.Studio />}
              <span>{isPro ? 'PRO UNLIMITED EDITION' : 'BASIC MODE'}</span>
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: theme.subText }}>
            Full-screen active recall arena: build 3D flashcard drills or generate Quizlet-style mock exams from lecture files.
          </p>
        </div>

        {/* Mode Switcher */}
        <div style={{ display: 'flex', background: theme.solidCard, padding: '5px', borderRadius: '16px', border: `1px solid ${theme.border}`, gap: '6px' }}>
          <button
            type="button"
            onClick={() => {
              soundFX.playSwitch();
              setStudioMode('flashcards');
            }}
            style={{
              padding: '10px 18px',
              borderRadius: '12px',
              border: 'none',
              fontFamily: 'inherit',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              background: studioMode === 'flashcards' ? theme.heroGradient : 'transparent',
              color: studioMode === 'flashcards' ? '#FFFFFF' : theme.subText,
            }}
          >
            3D Flashcards ({deck.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playSwitch();
              setStudioMode('exam');
            }}
            style={{
              padding: '10px 18px',
              borderRadius: '12px',
              border: 'none',
              fontFamily: 'inherit',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              background: studioMode === 'exam' ? theme.heroGradient : 'transparent',
              color: studioMode === 'exam' ? '#FFFFFF' : theme.subText,
            }}
          >
            Lecture-to-AI Exam
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB A: 3D FLASHCARD BUILDER & 1-BY-1 TIMED SHUFFLE DRILL              */}
      {/* ===================================================================== */}
      {studioMode === 'flashcards' && (
        <div className="stagger-2">
          {!drillActive ? (
            <div className="responsive-two-col">
              {/* Left: Add Custom Flashcards + Pro AI Generator */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Add Flashcards to Deck</h3>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: isPro ? theme.primary : theme.secondary }}>
                    {isPro ? `${deck.length} Cards (Unlimited)` : `${deck.length} / ${BASIC_CARD_LIMIT} Basic Limit`}
                  </span>
                </div>

                <form onSubmit={handleAddCustomCard}>
                  <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>FRONT (QUESTION / TERM)</label>
                  <input
                    className="input-field"
                    placeholder="e.g. What is Dijkstra's greedy invariant?"
                    value={newFront}
                    onChange={(e) => setNewFront(e.target.value)}
                  />
                  <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>BACK (ANSWER / EXPLANATION)</label>
                  <textarea
                    rows={2}
                    className="input-field"
                    placeholder="e.g. Always expands the unvisited vertex with the smallest tentative distance."
                    value={newBack}
                    onChange={(e) => setNewBack(e.target.value)}
                  />
                  <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                    {!isPro && deck.length >= BASIC_CARD_LIMIT ? 'Upgrade to Pro to Add More Cards' : 'Add Flashcard to Deck'}
                  </button>
                </form>

                {/* Pro Feature: AI Instant Card Expansion */}
                <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: `1px solid ${theme.border}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: theme.primary }}>PRO AI AUTO-DECK BUILDER</span>
                    {!isPro && <Icons.Lock />}
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      className="input-field"
                      style={{ marginBottom: 0 }}
                      placeholder="Topic (e.g. Graph Theory)"
                      value={aiTopic}
                      onChange={(e) => setAiTopic(e.target.value)}
                    />
                    <button type="button" className="btn-soft" onClick={handleProAiGenerateCards}>
                      {isPro ? '+2 AI Cards' : 'Unlock'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Deck Queue & Start 1-by-1 Drill Launcher */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Your Study Deck ({deck.length} Cards)</h3>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.subText }}>
                      Start the 1-by-1 drill with live timer, shuffle, and accuracy tracking.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn-soft" onClick={() => startFlashcardDrill(true)}>
                      <Icons.Shuffle />
                      <span>Shuffle &amp; Start</span>
                    </button>
                    <button type="button" className="btn-primary" onClick={() => startFlashcardDrill(false)}>
                      <Icons.Play />
                      <span>Start Drill</span>
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '340px', overflowY: 'auto' }}>
                  {deck.map((card, i) => (
                    <div key={card.id} style={{ background: theme.bg, padding: '13px 15px', borderRadius: '16px', border: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 800, color: theme.primary }}>CARD #{i + 1}</div>
                        <div style={{ fontWeight: 700, fontSize: '13px', marginTop: '2px' }}>{card.q}</div>
                        <div style={{ fontSize: '12px', color: theme.subText, marginTop: '3px' }}>{card.a}</div>
                      </div>
                      {deck.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playTap();
                            setDeck((prev) => prev.filter((c) => c.id !== card.id));
                          }}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          <Icons.Trash />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* ACTIVE 1-BY-1 TIMED & SHUFFLED 3D FLASHCARD ARENA */
            <div className="glass-card" style={{ padding: '28px', maxWidth: '780px', margin: '0 auto' }}>
              {!drillFinished ? (
                <>
                  {/* Top Drill Telemetry Bar: Progress, Correct Score, Timer, Shuffle */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ background: theme.primarySoft, color: theme.primary, fontWeight: 800, fontSize: '12px', padding: '6px 12px', borderRadius: '999px' }}>
                        Card {drillIdx + 1} of {drillCards.length}
                      </span>
                      <span style={{ background: theme.success, color: theme.successText, fontWeight: 800, fontSize: '12px', padding: '6px 12px', borderRadius: '999px' }}>
                        Correct: {correctCount}
                      </span>
                      <span style={{ background: theme.bg, color: theme.text, border: `1px solid ${theme.border}`, fontWeight: 800, fontSize: '12px', padding: '6px 12px', borderRadius: '999px' }}>
                        Timer: {drillMins}:{drillSecs}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" className="btn-soft" onClick={handleShuffleActiveDrill} style={{ padding: '7px 12px', fontSize: '12px' }}>
                        <Icons.Shuffle />
                        <span>Shuffle</span>
                      </button>
                      <button type="button" className="btn-soft" onClick={() => setDrillActive(false)} style={{ padding: '7px 12px', fontSize: '12px' }}>
                        Exit Drill
                      </button>
                    </div>
                  </div>

                  {/* Line-Up Progress Bar */}
                  <div style={{ width: '100%', height: '6px', background: theme.bg, borderRadius: '999px', overflow: 'hidden', marginBottom: '22px' }}>
                    <div
                      style={{
                        width: `${((drillIdx + 1) / drillCards.length) * 100}%`,
                        height: '100%',
                        background: theme.heroGradient,
                        transition: 'width 0.35s ease',
                      }}
                    />
                  </div>

                  {/* Large 3D Flip Card Stage */}
                  <div
                    className="flashcard-scene"
                    onClick={() => {
                      soundFX.playFlip();
                      setIsFlipped(!isFlipped);
                    }}
                  >
                    <div className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
                      <div className="flashcard-face flashcard-front">
                        <div style={{ fontSize: '11px', fontWeight: 800, color: theme.primary, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Question • Click Card to Flip in 3D
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: 800, lineHeight: 1.45, textAlign: 'center', padding: '12px' }}>
                          {drillCards[drillIdx]?.q}
                        </div>
                        <div style={{ fontSize: '12px', color: theme.subText, textAlign: 'center' }}>
                          Think of the answer, then flip to grade yourself
                        </div>
                      </div>

                      <div className="flashcard-face flashcard-back">
                        <div style={{ fontSize: '11px', fontWeight: 800, opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Answer • Click to Flip Back
                        </div>
                        <div style={{ fontSize: '19px', fontWeight: 700, lineHeight: 1.45, textAlign: 'center', padding: '12px' }}>
                          {drillCards[drillIdx]?.a}
                        </div>
                        <div style={{ fontSize: '12px', opacity: 0.9, textAlign: 'center' }}>
                          Did you get it right? Mark below to advance
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Self-Grading Buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '20px' }}>
                    <button
                      type="button"
                      onClick={() => recordDrillAnswer(false)}
                      style={{
                        padding: '14px',
                        borderRadius: '16px',
                        border: '1.5px solid #EF4444',
                        background: 'rgba(239, 68, 68, 0.10)',
                        color: '#EF4444',
                        fontFamily: 'inherit',
                        fontWeight: 800,
                        fontSize: '14px',
                        cursor: 'pointer',
                      }}
                    >
                      Needs Review (Incorrect)
                    </button>
                    <button type="button" onClick={() => recordDrillAnswer(true)} className="btn-primary" style={{ padding: '14px', fontSize: '14px' }}>
                      Got It Right (Correct)
                    </button>
                  </div>
                </>
              ) : (
                /* DRILL COMPLETION SUMMARY */
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <h2 style={{ margin: '0 0 6px', fontSize: '24px', fontWeight: 800 }}>Flashcard Drill Complete</h2>
                  <p style={{ margin: '0 0 20px', fontSize: '14px', color: theme.subText }}>
                    Completed {drillCards.length} cards in {drillMins}:{drillSecs}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '24px', flexWrap: 'wrap' }}>
                    <CircularProgressRing
                      percent={Math.round((correctCount / drillCards.length) * 100)}
                      size={104}
                      stroke={9}
                      color={theme.primary}
                      trackColor={theme.primarySoft}
                      label={`${Math.round((correctCount / drillCards.length) * 100)}%`}
                      subLabel="ACCURACY"
                    />
                    <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: theme.successText }}>Correct Answers: {correctCount}</div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color: '#EF4444' }}>Needs Review: {missedCount}</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: theme.subText }}>Total Time: {drillMins}:{drillSecs}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <button type="button" className="btn-soft" onClick={() => startFlashcardDrill(true)}>
                      <Icons.Shuffle />
                      <span>Shuffle &amp; Drill Again</span>
                    </button>
                    <button type="button" className="btn-primary" onClick={() => setDrillActive(false)}>
                      Back to Deck Builder
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB B: BIG GIZMO / QUIZLET-STYLE LECTURE-TO-AI EXAM                   */}
      {/* ===================================================================== */}
      {studioMode === 'exam' && (
        <div className="stagger-2" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Source Upload & File Quota Bar */}
          <div className="glass-card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Lecture Materials &amp; Notes Source</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: theme.subText }}>
                  {isPro
                    ? `Pro Active: Unlimited lecture file uploads (${uploadedFiles.length} uploaded)`
                    : `Basic Mode: ${uploadedFiles.length} of ${BASIC_FILE_LIMIT} lecture files uploaded`}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => {
                    if (!isPro && uploadedFiles.length >= BASIC_FILE_LIMIT) {
                      onOpenProModal();
                      return;
                    }
                    examFileInputRef.current?.click();
                  }}
                >
                  <Icons.Upload />
                  <span>
                    {!isPro && uploadedFiles.length >= BASIC_FILE_LIMIT
                      ? 'Limit Reached (Upgrade)'
                      : `Upload Lecture File (${isPro ? 'Unlimited' : `${uploadedFiles.length}/${BASIC_FILE_LIMIT}`})`}
                  </span>
                </button>
                <input ref={examFileInputRef} type="file" accept=".pdf,.txt,.md,.doc,.docx" style={{ display: 'none' }} onChange={handleUploadLectureFile} />

                <button type="button" className="btn-primary" onClick={handleSynthesizeExam}>
                  Generate Mock Exam
                </button>
              </div>
            </div>

            {/* Uploaded Files Chips */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {uploadedFiles.map((f, idx) => (
                <span
                  key={`${f.name}-${idx}`}
                  style={{
                    background: theme.primarySoft,
                    color: theme.primary,
                    padding: '6px 12px',
                    borderRadius: '11px',
                    fontSize: '12px',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Icons.FileText />
                  <span>{f.name} ({f.size})</span>
                </span>
              ))}
            </div>

            <textarea
              rows={2}
              className="input-field"
              style={{ marginBottom: 0, fontSize: '13px' }}
              placeholder="Paste additional lecture notes or syllabus topics here..."
              value={lectureNotes}
              onChange={(e) => setLectureNotes(e.target.value)}
            />
          </div>

          {/* BIG HIGH-READABILITY QUIZLET / GIZMO EXAM STAGE */}
          <div className="glass-card" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ background: theme.heroGradient, color: '#FFFFFF', fontWeight: 800, fontSize: '12px', padding: '6px 14px', borderRadius: '999px' }}>
                  Question {currentExamIdx + 1} of {examQuestions.length}
                </span>
                <span style={{ fontSize: '13px', fontWeight: 800, color: theme.primary }}>
                  Score: {examScore} / {examQuestions.length}
                </span>
              </div>

              {/* Question Number Pills */}
              <div style={{ display: 'flex', gap: '6px' }}>
                {examQuestions.map((_, idx) => {
                  const answered = typeof examAnswers[idx] === 'number';
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        soundFX.playTap();
                        setCurrentExamIdx(idx);
                      }}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '10px',
                        border: currentExamIdx === idx ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
                        background: answered ? theme.primarySoft : theme.bg,
                        color: answered ? theme.primary : theme.text,
                        fontWeight: 800,
                        fontSize: '13px',
                        cursor: 'pointer',
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Large Question Card */}
            {examQuestions[currentExamIdx] && (() => {
              const qItem = examQuestions[currentExamIdx];
              const userChoice = examAnswers[currentExamIdx];
              const isAnswered = typeof userChoice === 'number';

              return (
                <div>
                  <h2 style={{ margin: '0 0 20px', fontSize: '21px', fontWeight: 800, lineHeight: 1.45 }}>
                    {qItem.q}
                  </h2>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', marginBottom: '18px' }}>
                    {qItem.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === qItem.answerIdx;
                      const isPicked = userChoice === oIdx;
                      let bg = theme.bg;
                      let border = `1.5px solid ${theme.border}`;
                      if (isAnswered && isCorrect) {
                        bg = theme.success;
                        border = `2px solid ${theme.successText}`;
                      } else if (isAnswered && isPicked && !isCorrect) {
                        bg = 'rgba(239, 68, 68, 0.14)';
                        border = '2px solid #EF4444';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            if (oIdx === qItem.answerIdx) soundFX.playSuccess();
                            else soundFX.playTap();
                            setExamAnswers((prev) => ({ ...prev, [currentExamIdx]: oIdx }));
                          }}
                          style={{
                            textAlign: 'left',
                            padding: '16px 18px',
                            borderRadius: '18px',
                            background: bg,
                            border,
                            color: theme.text,
                            fontFamily: 'inherit',
                            fontSize: '15px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                          }}
                        >
                          <span
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: '9px',
                              background: theme.solidCard,
                              border: `1px solid ${theme.border}`,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '13px',
                              fontWeight: 800,
                              flexShrink: 0,
                            }}
                          >
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div style={{ background: theme.primarySoft, border: `1px solid ${theme.primary}`, padding: '15px 18px', borderRadius: '16px', marginBottom: '18px', fontSize: '14px', lineHeight: 1.5 }}>
                      <strong style={{ color: theme.primary }}>AI Tutor Explanation: </strong>
                      {qItem.explanation}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      type="button"
                      className="btn-soft"
                      disabled={currentExamIdx === 0}
                      onClick={() => setCurrentExamIdx((i) => Math.max(0, i - 1))}
                    >
                      Previous Question
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => setCurrentExamIdx((i) => (i + 1) % examQuestions.length)}
                    >
                      {currentExamIdx + 1 < examQuestions.length ? 'Next Question' : 'Review from Question 1'}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. TUTORS DIRECTORY, TUTOR CONSOLE & INTERACTIVE WHITEBOARD ROOM
// ============================================================================

interface PeerProfile {
  id: string;
  name: string;
  initials: string;
  type: 'Peer Tutor' | 'StudyBuddy';
  subjects: string[];
  matchScore: number;
  rating: string;
  reviews: number;
  ratePerHr: number;
  bio: string;
}

const PEER_DIRECTORY: PeerProfile[] = [
  { id: 'p1', name: 'Dr. Sarah Chen', initials: 'SC', type: 'Peer Tutor', subjects: ['Calculus II', 'Linear Algebra', 'Physics'], matchScore: 98, rating: '5.0', reviews: 48, ratePerHr: 180, bio: 'Step-by-step visual derivations and midterm exam preparation.' },
  { id: 'p2', name: 'Elena Vance', initials: 'EV', type: 'Peer Tutor', subjects: ['Data Structures', 'Algorithms', 'React'], matchScore: 96, rating: '5.0', reviews: 54, ratePerHr: 160, bio: 'Binary trees, dynamic programming, and clean code mentorship.' },
  { id: 'p3', name: 'Marcus Reyes', initials: 'MR', type: 'StudyBuddy', subjects: ['Data Structures', 'Discrete Math'], matchScore: 94, rating: '4.9', reviews: 19, ratePerHr: 0, bio: 'Looking for an evening accountability partner for CS problem sets.' },
  { id: 'p4', name: 'Lisa Wong', initials: 'LW', type: 'Peer Tutor', subjects: ['Organic Chemistry', 'Biology'], matchScore: 91, rating: '4.8', reviews: 32, ratePerHr: 150, bio: 'Concept mapping and active-recall flashcard drills.' },
];

const StudentTutorsView = ({
  theme,
  isPro,
  activeBookingsCount,
  onOpenProModal,
  onBookPeer,
}: {
  theme: AppTheme;
  isPro: boolean;
  activeBookingsCount: number;
  onOpenProModal: () => void;
  onBookPeer: (peer: PeerProfile, subject: string, date: string, time: string) => void;
}) => {
  const [filter, setFilter] = useState<'All' | 'Peer Tutor' | 'StudyBuddy'>('All');
  const [search, setSearch] = useState('');
  const [bookingPeer, setBookingPeer] = useState<PeerProfile | null>(null);
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('15:00');

  const list = PEER_DIRECTORY.filter((p) => {
    const matchType = filter === 'All' || p.type === filter;
    const matchQuery = !search.trim() || p.name.toLowerCase().includes(search.toLowerCase()) || p.subjects.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    return matchType && matchQuery;
  });

  return (
    <div style={{ padding: '20px' }}>
      <div className="stagger-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 4px' }}>Find Peer Tutors &amp; StudyBuddies</h2>
          <p style={{ margin: 0, fontSize: '13px', color: theme.subText }}>
            {isPro ? 'StudyMate Pro Active: Unlimited bookings & 15% session fee discount.' : `Basic Plan: ${activeBookingsCount} of 2 free active bookings used.`}
          </p>
        </div>
        {!isPro && (
          <button className="btn-soft" style={{ fontSize: '12px' }} onClick={onOpenProModal}>
            <Icons.Crown />
            <span>Get 15% Off &amp; Unlimited Bookings</span>
          </button>
        )}
      </div>

      <div className="stagger-2" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px' }}>
        <input className="input-field" style={{ marginBottom: 0, maxWidth: '280px' }} placeholder="Search subject or tutor..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <div style={{ display: 'flex', gap: '8px' }}>
          {(['All', 'Peer Tutor', 'StudyBuddy'] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              style={{
                padding: '9px 16px',
                borderRadius: '999px',
                border: filter === item ? 'none' : `1px solid ${theme.border}`,
                background: filter === item ? theme.heroGradient : theme.solidCard,
                color: filter === item ? '#FFFFFF' : theme.text,
                fontFamily: 'inherit',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="cards-grid-2 stagger-3">
        {list.map((peer) => {
          const discountedRate = Math.round(peer.ratePerHr * 0.85);
          return (
            <div key={peer.id} className="glass-card glass-card-interactive" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: 46, height: 46, borderRadius: '50%', background: theme.heroGradient, color: '#FFFFFF', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{peer.initials}</div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>{peer.name}</h3>
                    <div style={{ fontSize: '12px', color: theme.primary, fontWeight: 700 }}>{peer.type} • {peer.rating} Rating ({peer.reviews})</div>
                  </div>
                </div>
                <CircularProgressRing percent={peer.matchScore} size={54} stroke={5} color={theme.primary} trackColor={theme.primarySoft} label={`${peer.matchScore}%`} />
              </div>

              <p style={{ margin: '0 0 12px', fontSize: '13px', color: theme.subText }}>{peer.bio}</p>

              <div style={{ background: theme.bg, padding: '8px 12px', borderRadius: '12px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ fontWeight: 700 }}>
                  {peer.ratePerHr === 0 ? 'Free Peer Study Exchange' : isPro ? <><span style={{ textDecoration: 'line-through', color: theme.subText, marginRight: '6px' }}>₱{peer.ratePerHr}/hr</span><span style={{ color: theme.primary, fontWeight: 800 }}>₱{discountedRate}/hr (15% Pro Off)</span></> : `₱${peer.ratePerHr}/hr`}
                </span>
                {isPro && <span style={{ color: theme.primary, fontWeight: 800, fontSize: '10px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}><Icons.Zap /><span>15-MIN PRIORITY</span></span>}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
                {peer.subjects.map((sub) => (
                  <span key={sub} style={{ background: theme.primarySoft, color: theme.primary, fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '8px' }}>{sub}</span>
                ))}
              </div>

              <button
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  if (!isPro && activeBookingsCount >= 2) {
                    onOpenProModal();
                    return;
                  }
                  setBookingPeer(peer);
                  setSubject(peer.subjects[0]);
                }}
              >
                {!isPro && activeBookingsCount >= 2 ? 'Upgrade to Pro to Book More' : 'Request Session'}
              </button>
            </div>
          );
        })}
      </div>

      {bookingPeer && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Book {bookingPeer.name}</h3>
              <div onClick={() => setBookingPeer(null)} style={{ cursor: 'pointer' }}><Icons.Close /></div>
            </div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>SUBJECT</label>
            <select className="input-field" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {bookingPeer.subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>DATE</label>
                <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>TIME</label>
                <input type="time" className="input-field" value={time} onChange={(e) => setTime(e.target.value)} />
              </div>
            </div>
            <button className="btn-primary" style={{ width: '100%' }} onClick={() => { onBookPeer(bookingPeer, subject, date, time); setBookingPeer(null); }}>
              Confirm Booking
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- INTERACTIVE COLLABORATIVE WHITEBOARD ROOM ---
const LiveRoomModal = ({
  session,
  role,
  isPro,
  onOpenProModal,
  onExportSuccess,
  onComplete,
  onClose,
  theme,
}: {
  session: Task;
  role: 'student' | 'tutor';
  isPro: boolean;
  onOpenProModal: () => void;
  onExportSuccess: (msg: string) => void;
  onComplete: (id: string) => void;
  onClose: () => void;
  theme: AppTheme;
}) => {
  const isTutor = role === 'tutor';
  const [seconds, setSeconds] = useState(0);
  const [boardText, setBoardText] = useState('Session Notes:\n1. Problem Statement & Complexity\n2. Guided Walkthrough');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [penColor, setPenColor] = useState('#5B46F6');

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = theme.isDark ? '#141226' : '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [theme.isDark]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleExportPng = () => {
    if (!isPro && !isTutor) {
      onOpenProModal();
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    soundFX.playSuccess();
    const link = document.createElement('a');
    link.download = `StudyMate-Whiteboard-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onExportSuccess('Exported annotated whiteboard PNG');
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '620px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ background: theme.primarySoft, color: theme.primary, fontSize: '11px', fontWeight: 800, padding: '4px 10px', borderRadius: '999px' }}>
              LIVE WHITEBOARD • {mm}:{ss}
            </span>
            {(isPro || isTutor) && (
              <span style={{ background: 'rgba(239,68,68,0.12)', color: '#EF4444', fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <span className="rec-dot" />
                <span>CLOUD REPLAY ON</span>
              </span>
            )}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.subText }}><Icons.Close /></button>
        </div>

        <h3 style={{ margin: '0 0 10px', fontSize: '19px', fontWeight: 800 }}>{session.title}</h3>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: theme.bg, padding: '8px 12px', borderRadius: '13px', border: `1px solid ${theme.border}`, marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Icons.Pen />
            {['#5B46F6', '#EC4899', '#10B981', '#F59E0B', theme.isDark ? '#F8FAFC' : '#1E1B4B'].map((c) => (
              <button key={c} type="button" onClick={() => setPenColor(c)} style={{ width: 20, height: 20, borderRadius: '50%', background: c, border: penColor === c ? '2.5px solid #FACC15' : 'none', cursor: 'pointer' }} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              className="btn-soft"
              style={{ padding: '5px 10px', fontSize: '11px' }}
              onClick={() => {
                const canvas = canvasRef.current;
                const ctx = canvas?.getContext('2d');
                if (canvas && ctx) {
                  ctx.fillStyle = theme.isDark ? '#141226' : '#FFFFFF';
                  ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
              }}
            >
              Clear
            </button>
            <button type="button" className="btn-primary" style={{ padding: '5px 11px', fontSize: '11px' }} onClick={handleExportPng}>
              {!isPro && !isTutor ? <Icons.Lock /> : <Icons.Download />}
              <span>Export PNG</span>
            </button>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={560}
          height={200}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => (isDrawingRef.current = false)}
          onPointerLeave={() => (isDrawingRef.current = false)}
          style={{ width: '100%', height: '200px', borderRadius: '16px', border: `1.5px solid ${theme.primary}`, touchAction: 'none', cursor: 'crosshair', marginBottom: '10px', display: 'block' }}
        />

        <textarea rows={2} className="input-field" value={boardText} onChange={(e) => setBoardText(e.target.value)} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <button onClick={() => onComplete(session.id)} className="btn-primary">{isTutor ? 'Finish & Log Class' : 'Complete Session'}</button>
          <button onClick={onClose} className="btn-soft">Leave Room</button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 6. MESSAGES WITH FILE UPLOAD ATTACHMENTS (STUDENT & TUTOR)
// ============================================================================

interface ChatAttachment {
  name: string;
  size: string;
  dataUrl: string;
  isImage: boolean;
}

interface ChatMessageItem {
  id: string;
  fromMe: boolean;
  text: string;
  time: string;
  attachment?: ChatAttachment;
}

interface ChatThread {
  id: string;
  name: string;
  initials: string;
  subtitle: string;
  unread: number;
  messages: ChatMessageItem[];
}

const ChatView = ({
  threads,
  role,
  onSendMessage,
  onReadThread,
  theme,
}: {
  threads: ChatThread[];
  role: 'student' | 'tutor';
  onSendMessage: (id: string, text: string, attachment?: ChatAttachment) => void;
  onReadThread: (id: string) => void;
  theme: AppTheme;
}) => {
  const [selectedId, setSelectedId] = useState(threads[0]?.id || '');
  const [text, setText] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const chatFileRef = useRef<HTMLInputElement | null>(null);
  const active = threads.find((t) => t.id === selectedId) || threads[0];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKB = Math.max(1, Math.round(file.size / 1024));
    const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)} MB` : `${sizeKB} KB`;
    const isImage = file.type.startsWith('image/');

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingAttachment({
          name: file.name,
          size: sizeStr,
          dataUrl: reader.result,
          isImage,
        });
        soundFX.playTap();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!text.trim() && !pendingAttachment) || !active) return;
    soundFX.playSuccess();
    onSendMessage(active.id, text.trim() || (pendingAttachment ? `Shared file: ${pendingAttachment.name}` : ''), pendingAttachment || undefined);
    setText('');
    setPendingAttachment(null);
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2 className="stagger-1" style={{ fontSize: '24px', fontWeight: 800, margin: '0 0 16px' }}>
        {role === 'tutor' ? 'Student Inquiries & Class File Sharing' : 'Tutor & StudyBuddy Messages'}
      </h2>

      <div className="chat-responsive-grid stagger-2">
        <div>
          {threads.map((thread) => (
            <div
              key={thread.id}
              onClick={() => {
                soundFX.playTap();
                setSelectedId(thread.id);
                if (thread.unread > 0) onReadThread(thread.id);
              }}
              className="glass-card glass-card-interactive"
              style={{
                padding: '14px 16px',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                border: active?.id === thread.id ? `2px solid ${theme.primary}` : `1px solid ${theme.border}`,
              }}
            >
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: theme.heroGradient, color: '#FFFFFF', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {thread.initials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: '14px' }}>{thread.name}</div>
                <div style={{ fontSize: '11px', color: theme.primary, fontWeight: 700 }}>{thread.subtitle}</div>
                <div style={{ fontSize: '12px', color: theme.subText, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {thread.messages[thread.messages.length - 1]?.text}
                </div>
              </div>
            </div>
          ))}
        </div>

        {active && (
          <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', minHeight: '380px' }}>
            <div style={{ paddingBottom: '12px', marginBottom: '12px', borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 800 }}>{active.name}</span>
                <span style={{ fontSize: '12px', color: theme.primary, marginLeft: '8px', fontWeight: 700 }}>{active.subtitle}</span>
              </div>
              <span style={{ fontSize: '11px', color: theme.subText }}>Supports PDF, Notes &amp; Image Uploads</span>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '250px', overflowY: 'auto', marginBottom: '12px' }}>
              {active.messages.map((m) => (
                <div
                  key={m.id}
                  style={{
                    alignSelf: m.fromMe ? 'flex-end' : 'flex-start',
                    background: m.fromMe ? theme.heroGradient : theme.bg,
                    color: m.fromMe ? '#FFFFFF' : theme.text,
                    padding: '11px 14px',
                    borderRadius: '17px',
                    maxWidth: '78%',
                    fontSize: '13px',
                    border: m.fromMe ? 'none' : `1px solid ${theme.border}`,
                  }}
                >
                  {m.attachment && (
                    <div
                      style={{
                        background: m.fromMe ? 'rgba(255,255,255,0.18)' : theme.solidCard,
                        padding: '9px 11px',
                        borderRadius: '12px',
                        marginBottom: '6px',
                      }}
                    >
                      {m.attachment.isImage && (
                        <img
                          src={m.attachment.dataUrl}
                          alt={m.attachment.name}
                          style={{ width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '8px', marginBottom: '6px', display: 'block' }}
                        />
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: '12px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {m.attachment.name}
                          </div>
                          <div style={{ fontSize: '10px', opacity: 0.8 }}>{m.attachment.size}</div>
                        </div>
                        <a
                          href={m.attachment.dataUrl}
                          download={m.attachment.name}
                          style={{
                            color: m.fromMe ? '#FFFFFF' : theme.primary,
                            background: m.fromMe ? 'rgba(255,255,255,0.22)' : theme.primarySoft,
                            padding: '5px 8px',
                            borderRadius: '8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            textDecoration: 'none',
                            fontSize: '11px',
                            fontWeight: 800,
                          }}
                        >
                          <Icons.Download />
                        </a>
                      </div>
                    </div>
                  )}
                  <div>{m.text}</div>
                  <div style={{ fontSize: '10px', opacity: 0.75, marginTop: '3px', textAlign: 'right' }}>{m.time}</div>
                </div>
              ))}
            </div>

            {/* Pending File Attachment Preview */}
            {pendingAttachment && (
              <div style={{ background: theme.primarySoft, border: `1px solid ${theme.primary}`, padding: '8px 12px', borderRadius: '12px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: theme.primary }}>
                  <Icons.FileText />
                  <span>Ready to send: {pendingAttachment.name} ({pendingAttachment.size})</span>
                </div>
                <button type="button" onClick={() => setPendingAttachment(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.primary }}>
                  <Icons.Close />
                </button>
              </div>
            )}

            <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-soft"
                style={{ padding: '11px 12px' }}
                onClick={() => chatFileRef.current?.click()}
                title="Upload file or worksheet"
              >
                <Icons.Paperclip />
              </button>
              <input ref={chatFileRef} type="file" style={{ display: 'none' }} onChange={handleFileSelect} />

              <input
                className="input-field"
                style={{ marginBottom: 0 }}
                placeholder={`Message ${active.name} or attach study files...`}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit" className="btn-primary"><Icons.Send /></button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 7. EXPANDED PROFILE HUB (STREAKS, BADGES, ACTIVITY CHART & REFERRALS)
// ============================================================================

const ProfileView = ({
  theme,
  isDark,
  toggleTheme,
  profile,
  setProfile,
  role,
  isPro,
  proReceipt,
  onOpenProModal,
  onSignOut,
  onNotify,
  completedCount,
}: any) => {
  const isTutor = role === 'tutor';
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfile({ ...profile, avatarUrl: reader.result });
        onNotify('Profile photo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const weeklyHours = [
    { day: 'Mon', hrs: 2.5 },
    { day: 'Tue', hrs: 3.2 },
    { day: 'Wed', hrs: 1.8 },
    { day: 'Thu', hrs: 4.0 },
    { day: 'Fri', hrs: 3.5 },
    { day: 'Sat', hrs: 4.6 },
    { day: 'Sun', hrs: 2.9 },
  ];

  const badges = [
    { title: '7-Day Battle Streak', desc: 'Studied 7 consecutive days', unlocked: true },
    { title: 'Recall Architect', desc: 'Mastered 25+ 3D flashcards', unlocked: true },
    { title: 'Peer Collaborator', desc: 'Completed live whiteboard room', unlocked: true },
    { title: 'Pro Honor Roll', desc: 'Active StudyMate Pro member', unlocked: isPro || isTutor },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <div className="stagger-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>{isTutor ? 'Tutor Instructor Hub' : 'Scholar Profile & Momentum'}</h2>
        <button
          onClick={onSignOut}
          style={{
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#DC2626',
            border: 'none',
            borderRadius: '13px',
            padding: '10px 14px',
            fontFamily: 'inherit',
            fontWeight: 700,
            fontSize: '13px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Icons.LogOut /> Sign Out
        </button>
      </div>

      <div className="responsive-two-col stagger-2">
        {/* Left Column: Identity Card + Streak & Weekly Activity Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="glass-card" style={{ padding: '24px', textAlign: 'center' }}>
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                width: 90,
                height: 90,
                borderRadius: '50%',
                margin: '0 auto 12px',
                background: theme.heroGradient,
                color: '#FFFFFF',
                fontSize: '28px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (profile.name || 'U').slice(0, 2).toUpperCase()}
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoUpload} />
            <button type="button" onClick={() => fileRef.current?.click()} className="btn-soft" style={{ fontSize: '12px', marginBottom: '12px' }}>
              <Icons.Upload />
              <span>Change Photo</span>
            </button>

            <div>
              <span style={{ background: isPro && !isTutor ? theme.heroGradient : theme.primarySoft, color: isPro && !isTutor ? '#FFFFFF' : theme.primary, fontSize: '11px', fontWeight: 800, padding: '4px 12px', borderRadius: '999px', textTransform: 'uppercase' }}>
                {isTutor ? 'Verified Peer Tutor' : isPro ? 'StudyMate Pro Member' : 'Basic Free Student'}
              </span>
            </div>

            <h3 style={{ margin: '10px 0 4px', fontWeight: 800, fontSize: '20px' }}>{profile.name}</h3>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: theme.subText }}>{profile.school}</p>

            {/* Quick Stats Strip */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '16px' }}>
              <div style={{ background: theme.bg, padding: '10px 6px', borderRadius: '14px', border: `1px solid ${theme.border}` }}>
                <div style={{ fontSize: '18px', fontWeight: 800, color: theme.primary }}>7 Days</div>
                <div style={{ fontSize: '10px', color: theme.subText, fontWeight: 700 }}>STREAK</div>
              </div>
              <div style={{ background: theme.bg, padding: '10px 6px', borderRadius: '14px', border: `1px solid ${theme.border}` }}>
                <div style={{ fontSize: '18px', fontWeight: 800, color: theme.secondary }}>{completedCount * 120}</div>
                <div style={{ fontSize: '10px', color: theme.subText, fontWeight: 700 }}>SCHOLAR XP</div>
              </div>
              <div style={{ background: theme.bg, padding: '10px 6px', borderRadius: '14px', border: `1px solid ${theme.border}` }}>
                <div style={{ fontSize: '18px', fontWeight: 800 }}>Level 4</div>
                <div style={{ fontSize: '10px', color: theme.subText, fontWeight: 700 }}>RANK</div>
              </div>
            </div>

            <div style={{ background: theme.bg, padding: '14px 16px', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Dark Mode</div>
                <div style={{ fontSize: '12px', color: theme.subText }}>Switch night appearance</div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={isDark} onChange={toggleTheme} />
                <span className="slider" />
              </label>
            </div>
          </div>

          {/* Weekly Study Momentum Chart */}
          <div className="glass-card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: theme.primary }}><Icons.Flame /></span>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Weekly Focus Momentum</h3>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 800, color: theme.primary }}>22.5 hrs total</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', alignItems: 'end', height: '110px', paddingTop: '10px' }}>
              {weeklyHours.map((d) => (
                <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '28px',
                      height: `${Math.round((d.hrs / 5) * 76)}px`,
                      borderRadius: '8px',
                      background: theme.heroGradient,
                    }}
                    title={`${d.day}: ${d.hrs} hrs`}
                  />
                  <span style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Badges, Referral Code, Membership & Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Academic Achievements Grid */}
          <div className="glass-card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <span style={{ color: theme.primary }}><Icons.Award /></span>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Earned Academic Badges</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {badges.map((b) => (
                <div
                  key={b.title}
                  style={{
                    background: b.unlocked ? theme.primarySoft : theme.bg,
                    border: `1px solid ${b.unlocked ? theme.primary : theme.border}`,
                    padding: '12px',
                    borderRadius: '15px',
                    opacity: b.unlocked ? 1 : 0.55,
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '12px', color: b.unlocked ? theme.primary : theme.text }}>{b.title}</div>
                  <div style={{ fontSize: '11px', color: theme.subText, marginTop: '3px' }}>{b.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Campus Invite Referral Card */}
          <div className="glass-card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 800 }}>Invite StudyMates &amp; Earn Credits</h3>
            <p style={{ margin: '0 0 10px', fontSize: '12px', color: theme.subText }}>
              Share your campus invite code to give classmates ₱20 off their first tutoring session.
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ flex: 1, background: theme.bg, border: `1px dashed ${theme.primary}`, padding: '10px 14px', borderRadius: '12px', fontWeight: 800, fontSize: '13px', color: theme.primary }}>
                STUDYMATE-2026
              </div>
              <button
                type="button"
                className="btn-soft"
                onClick={() => {
                  soundFX.playSuccess();
                  navigator.clipboard?.writeText('STUDYMATE-2026').catch(() => {});
                  onNotify('Copied campus referral code STUDYMATE-2026');
                }}
              >
                <Icons.Copy />
                <span>Copy</span>
              </button>
            </div>
          </div>

          {!isTutor && (
            <div className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 800 }}>Membership &amp; E-Wallet Billing</h3>
              <p style={{ margin: '0 0 12px', fontSize: '12px', color: theme.subText }}>
                {isPro && proReceipt ? `Active: ${proReceipt.planName} via ${proReceipt.provider} (Ref: ${proReceipt.referenceNo}).` : 'Basic Free Tier active. Upgrade via GCash or Maya for unlimited AI Studio access.'}
              </p>
              <button className="btn-primary" style={{ width: '100%' }} onClick={onOpenProModal}>
                <Icons.Crown />
                <span>{isPro ? 'View Official GCash / Maya Receipt' : 'Upgrade to StudyMate Pro'}</span>
              </button>
            </div>
          )}

          <div className="glass-card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 800 }}>Academic Details</h3>
            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>DISPLAY NAME</label>
            <input className="input-field" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>UNIVERSITY</label>
            <input className="input-field" value={profile.school} onChange={(e) => setProfile({ ...profile, school: e.target.value })} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 8. TUTOR CONSOLE, CALENDAR, TASK MODAL & MAIN APP CONTROLLER
// ============================================================================

export interface StudentRequest {
  id: string;
  studentName: string;
  initials: string;
  course: string;
  question: string;
  date: string;
  time: string;
  urgency: 'Exam Tomorrow' | 'Standard';
  isProStudent?: boolean;
}

const TutorConsoleView = ({
  teachingSessions,
  requests,
  onAcceptRequest,
  onDeclineRequest,
  onCompleteSession,
  onLaunchTeachingRoom,
  onSwitchDemoRole,
  isDemo,
  soundEnabled,
  onToggleSound,
  acceptingStudents,
  setAcceptingStudents,
  profile,
  theme,
  sessionsTaught,
}: any) => (
  <div style={{ padding: '20px' }}>
    <header className="stagger-1" style={{ marginBottom: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <StudyMateLogo size={42} showText={false} />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0, fontSize: '23px', fontWeight: 800 }}>Mentor {profile.name || 'Instructor'}</h1>
            <span style={{ background: theme.primarySoft, color: theme.primary, fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Icons.GraduationCap />
              <span>TUTOR CONSOLE</span>
            </span>
          </div>
          <p style={{ margin: '2px 0 0', fontSize: '13px', color: theme.subText }}>Manage student booking requests, teaching schedule &amp; whiteboards</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button onClick={onToggleSound} className="btn-soft" style={{ padding: '9px 12px' }}>{soundEnabled ? <Icons.VolumeOn /> : <Icons.VolumeOff />}</button>
        {isDemo && (
          <button onClick={onSwitchDemoRole} className="btn-soft" style={{ fontSize: '12px' }}>
            <Icons.Repeat />
            <span>Student View</span>
          </button>
        )}
        <button
          onClick={() => setAcceptingStudents(!acceptingStudents)}
          style={{ background: acceptingStudents ? theme.primarySoft : theme.solidCard, color: acceptingStudents ? theme.primary : theme.subText, border: `1px solid ${theme.border}`, borderRadius: '999px', padding: '9px 15px', fontFamily: 'inherit', fontWeight: 700, fontSize: '12px', cursor: 'pointer' }}
        >
          {acceptingStudents ? 'Office Hours Open' : 'Office Hours Paused'}
        </button>
      </div>
    </header>

    <div className="tutor-kpi-strip stagger-2">
      <div className="glass-card" style={{ padding: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>STUDENT QUEUE</div>
        <div style={{ fontSize: '26px', fontWeight: 800, color: theme.secondary, marginTop: '4px' }}>{requests.length}</div>
      </div>
      <div className="glass-card" style={{ padding: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>TODAY&apos;S CLASSES</div>
        <div style={{ fontSize: '26px', fontWeight: 800, color: theme.primary, marginTop: '4px' }}>{teachingSessions.length}</div>
      </div>
      <div className="glass-card" style={{ padding: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>CLASSES TAUGHT</div>
        <div style={{ fontSize: '26px', fontWeight: 800, marginTop: '4px' }}>{sessionsTaught}</div>
      </div>
      <div className="glass-card" style={{ padding: '16px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>MENTOR RATING</div>
        <div style={{ fontSize: '26px', fontWeight: 800, color: theme.primary, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span>4.98</span>
          <Icons.Star filled={true} />
        </div>
      </div>
    </div>

    <div className="tutor-console-grid stagger-3">
      <div className="glass-card" style={{ padding: '22px' }}>
        <h3 style={{ margin: '0 0 14px', fontSize: '17px', fontWeight: 800 }}>Incoming Student Requests</h3>
        {requests.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {requests.map((req: StudentRequest) => (
              <div key={req.id} style={{ background: theme.bg, padding: '16px', borderRadius: '18px', border: `1px solid ${theme.border}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: theme.heroGradient, color: '#FFFFFF', fontWeight: 800, fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{req.initials}</div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{req.studentName}</span>
                        {req.isProStudent && <span style={{ background: theme.heroGradient, color: '#FFFFFF', fontSize: '9px', fontWeight: 800, padding: '2px 8px', borderRadius: '999px' }}>PRO SLA</span>}
                      </div>
                      <div style={{ fontSize: '12px', color: theme.primary, fontWeight: 700 }}>{req.course}</div>
                    </div>
                  </div>
                  <span style={{ background: theme.primarySoft, color: theme.primary, fontSize: '10px', fontWeight: 800, padding: '4px 9px', borderRadius: '999px' }}>{req.urgency}</span>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '13px' }}>&ldquo;{req.question}&rdquo;</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '8px' }}>
                  <button onClick={() => onAcceptRequest(req)} className="btn-primary" style={{ padding: '9px' }}>Accept &amp; Schedule</button>
                  <button onClick={() => onDeclineRequest(req.id)} className="btn-soft" style={{ background: 'rgba(239,68,68,0.12)', color: '#DC2626', padding: '9px' }}>Decline</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '13px', color: theme.subText }}>No pending student booking requests.</p>
        )}
      </div>

      <div className="glass-card" style={{ padding: '22px' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '17px', fontWeight: 800 }}>Confirmed Teaching Schedule</h3>
        {teachingSessions.map((session: Task) => (
          <div key={session.id} style={{ background: theme.bg, padding: '14px 16px', borderRadius: '17px', border: `1px solid ${theme.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: '14px' }}>{session.title}</div>
              <div style={{ fontSize: '12px', color: theme.subText }}>{session.deadline} • {formatTime(session.time)}</div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => onLaunchTeachingRoom(session)} className="btn-primary" style={{ padding: '8px 14px', fontSize: '12px' }}><Icons.Video /><span>Teach</span></button>
              <button onClick={() => onCompleteSession(session.id)} className="btn-soft" style={{ padding: '8px 11px', fontSize: '12px' }}><Icons.Check /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const CalendarView = ({ tasks, onEdit, theme }: any) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const getIsoDate = (day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const tasksForDay = tasks.filter((t: Task) => t.deadline === selectedDate);

  return (
    <div style={{ padding: '20px' }}>
      <div className="stagger-1" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
        <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="btn-soft">&lt;</button>
        <h2 style={{ fontSize: '20px', margin: 0, fontWeight: 800 }}>{monthNames[month]} {year}</h2>
        <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="btn-soft">&gt;</button>
      </div>
      <div className="responsive-two-col stagger-2">
        <div className="glass-card" style={{ padding: '18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '10px', textAlign: 'center' }}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <div key={i} style={{ fontSize: '12px', fontWeight: 700, color: theme.subText }}>{d}</div>)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
            {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`e-${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const iso = getIsoDate(day);
              const isSelected = selectedDate === iso;
              const hasTask = tasks.some((t: Task) => t.deadline === iso);
              return (
                <div
                  key={day}
                  onClick={() => setSelectedDate(iso)}
                  style={{
                    aspectRatio: '1/1',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '14px',
                    cursor: 'pointer',
                    background: isSelected ? theme.heroGradient : 'transparent',
                    color: isSelected ? '#FFFFFF' : theme.text,
                    fontWeight: isSelected ? 800 : 500,
                  }}
                >
                  <span>{day}</span>
                  {hasTask && <span style={{ width: 5, height: 5, borderRadius: '50%', background: isSelected ? '#FACC15' : theme.primary, marginTop: 2 }} />}
                </div>
              );
            })}
          </div>
        </div>
        <div>
          <h4 style={{ margin: '0 0 12px', fontSize: '12px', color: theme.subText, textTransform: 'uppercase' }}>Schedule for {selectedDate}</h4>
          {tasksForDay.length > 0 ? (
            tasksForDay.map((t: Task) => (
              <div key={t.id} onClick={() => onEdit(t)} className="glass-card glass-card-interactive" style={{ padding: '16px', marginBottom: '10px', cursor: 'pointer' }}>
                <div style={{ fontWeight: 700, fontSize: '15px' }}>{t.title}</div>
                <div style={{ fontSize: '12px', color: theme.subText, marginTop: '4px' }}>{t.category} • {formatTime(t.time)}</div>
              </div>
            ))
          ) : (
            <div className="glass-card" style={{ padding: '26px', textAlign: 'center', color: theme.subText, fontSize: '13px' }}>No study blocks scheduled on this day.</div>
          )}
        </div>
      </div>
    </div>
  );
};

const TaskFormModal = ({ taskToEdit, onSave, onCancel, theme }: any) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Self-Study',
    deadline: new Date().toISOString().split('T')[0],
    time: '15:00',
    isFavorite: false,
  });

  useEffect(() => {
    if (taskToEdit) setFormData({ ...taskToEdit, time: taskToEdit.time || '15:00' });
  }, [taskToEdit]);

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '19px', fontWeight: 800 }}>{taskToEdit ? 'Edit Study Task' : 'New Study Task'}</h3>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.subText }}><Icons.Close /></button>
        </div>
        <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>TITLE</label>
        <input className="input-field" placeholder="e.g. Linear Algebra Problem Set" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>DATE</label>
            <input type="date" className="input-field" value={formData.deadline} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: theme.subText }}>TIME</label>
            <input type="time" className="input-field" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary" style={{ width: '100%' }} onClick={() => onSave(formData)}>Save Study Task</button>
      </div>
    </div>
  );
};

// --- DSA MIN-HEAP ENGINE ---
export interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  time: string;
  isFavorite: boolean;
  completed: boolean;
}

const getTaskScore = (task: Task) => {
  let timestamp = new Date(`${task.deadline || '2099-12-31'}T${task.time || '23:59'}`).getTime();
  if (Number.isNaN(timestamp)) timestamp = Date.now();
  if (task.isFavorite) timestamp -= 1000000000000;
  return timestamp;
};

class MinHeap {
  heap: Task[] = [];
  storageKey: string;
  constructor(storageKey: string, seedData: Task[]) {
    this.storageKey = storageKey;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) this.heap = JSON.parse(stored);
      else {
        seedData.forEach((t) => this.insert(t));
      }
    } catch {
      this.heap = [...seedData];
    }
  }
  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.heap));
    } catch {}
  }
  insert(task: Task) {
    this.heap.push(task);
    this.heap.sort((a, b) => getTaskScore(a) - getTaskScore(b));
    this.save();
  }
  delete(id: string) {
    this.heap = this.heap.filter((t) => t.id !== id);
    this.save();
  }
  update(updated: Task) {
    this.delete(updated.id);
    this.insert(updated);
  }
  getSortedTasks(): Task[] {
    return [...this.heap].sort((a, b) => getTaskScore(a) - getTaskScore(b));
  }
}

const TODAY_ISO = new Date().toISOString().split('T')[0];

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(() => {
    try {
      const saved = localStorage.getItem('studymate_session_v7');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [tab, setTab] = useState('primary');
  const [isDark, setIsDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [burstActive, setBurstActive] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeRoom, setActiveRoom] = useState<Task | null>(null);

  const [proReceipt, setProReceipt] = useState<ProReceipt | null>(() => {
    try {
      const raw = localStorage.getItem('studymate_pro_receipt_v7');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [showProModal, setShowProModal] = useState(false);

  const studentHeap = useRef(
    new MinHeap('sm_student_heap_v7', [
      { id: 'st-101', title: 'Data Structures Tutoring with Elena Vance', description: 'Binary trees walkthrough', category: 'Tutoring', deadline: TODAY_ISO, time: '15:00', isFavorite: true, completed: false },
      { id: 'st-102', title: 'Calculus II Problem Set Review', description: 'Integration techniques', category: 'StudyBuddy', deadline: TODAY_ISO, time: '18:00', isFavorite: false, completed: false },
    ])
  );
  const tutorHeap = useRef(
    new MinHeap('sm_tutor_heap_v7', [
      { id: 'tu-201', title: '1-on-1 Class: Maya Lin (Data Structures)', description: 'AVL Tree rotations', category: '1-on-1 Mentorship', deadline: TODAY_ISO, time: '15:00', isFavorite: true, completed: false },
    ])
  );

  const [studentTasks, setStudentTasks] = useState<Task[]>([]);
  const [tutorClasses, setTutorClasses] = useState<Task[]>([]);
  const [requests, setRequests] = useState<StudentRequest[]>([
    { id: 'rq-1', studentName: 'Liam Navarro', initials: 'LN', course: 'Data Structures & Algorithms', question: 'Need help tracing Dijkstra shortest path before tomorrow morning.', date: TODAY_ISO, time: '16:30', urgency: 'Exam Tomorrow', isProStudent: true },
    { id: 'rq-2', studentName: 'Chloe Mendoza', initials: 'CM', course: 'Calculus II', question: '45-minute walkthrough on trigonometric substitution integrals.', date: TODAY_ISO, time: '19:00', urgency: 'Standard', isProStudent: false },
  ]);
  const [acceptingStudents, setAcceptingStudents] = useState(true);
  const [completedCount, setCompletedCount] = useState(14);
  const [sessionsTaught, setSessionsTaught] = useState(48);

  const [studentChats, setStudentChats] = useState<ChatThread[]>([
    {
      id: 'sc1',
      name: 'Elena Vance',
      initials: 'EV',
      subtitle: 'Peer Tutor • Data Structures',
      unread: 1,
      messages: [{ id: 'm1', fromMe: false, text: 'Ready for our 3:00 PM binary tree whiteboard session. Feel free to attach your worksheet here.', time: '11:20 AM' }],
    },
  ]);

  const [tutorChats, setTutorChats] = useState<ChatThread[]>([
    {
      id: 'tc1',
      name: 'Maya Lin',
      initials: 'ML',
      subtitle: 'Student • Data Structures',
      unread: 1,
      messages: [{ id: 'tm1', fromMe: false, text: 'Hi Mentor, sharing my AVL rotation notes ahead of our 3:00 PM class.', time: '11:10 AM' }],
    },
  ]);

  const [profile, setProfile] = useState<{ name: string; school: string; avatarUrl?: string }>({
    name: 'Ike Lanzaderas',
    school: 'StudyMate University',
  });

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const triggerCelebration = () => {
    setBurstActive(false);
    setTimeout(() => setBurstActive(true), 10);
    setTimeout(() => setBurstActive(false), 850);
  };

  const syncQueues = () => {
    setStudentTasks(studentHeap.current.getSortedTasks());
    setTutorClasses(tutorHeap.current.getSortedTasks());
  };

  useEffect(() => {
    syncQueues();
    if (currentUser) setProfile((p) => ({ ...p, name: currentUser.name, school: currentUser.school || p.school }));
  }, [currentUser]);

  const isTutor = currentUser?.role === 'tutor';
  const isPro = Boolean(proReceipt);
  const theme = getUnifiedTheme(isDark);
  const activeBookingsCount = studentTasks.filter((t) => t.category === 'Tutoring' || t.category === 'StudyBuddy').length;

  const handleTabSwitch = useCallback((nextTab: string) => {
    soundFX.playSwitch();
    setTab(nextTab);
  }, []);

  return (
    <>
      <GlobalStyles theme={theme} />
      <InteractiveConstellationCanvas isDark={isDark} />
      <div className="aura-layer">
        <div className="aura-orb-1" />
        <div className="aura-orb-2" />
      </div>
      <SparkBurst active={burstActive} />

      {toast && (
        <div className="toast-banner">
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: theme.primary }} />
          <span>{toast}</span>
        </div>
      )}

      {showIntro && !currentUser && <AnimatedIntroScreen onComplete={() => setShowIntro(false)} theme={theme} />}

      <ProSubscriptionModal
        isOpen={showProModal}
        onClose={() => setShowProModal(false)}
        isPro={isPro}
        existingReceipt={proReceipt}
        studentName={profile.name}
        onUpgradeSuccess={(receipt) => {
          soundFX.playProUnlock();
          setProReceipt(receipt);
          try {
            localStorage.setItem('studymate_pro_receipt_v7', JSON.stringify(receipt));
          } catch {}
          triggerCelebration();
          triggerToast(`StudyMate Pro Unlocked via ${receipt.provider}!`);
        }}
        theme={theme}
      />

      {!currentUser ? (
        <AuthView
          onAuthenticated={(user, isNew) => {
            soundFX.playSuccess();
            setCurrentUser(user);
            setTab('primary');
            try {
              localStorage.setItem('studymate_session_v7', JSON.stringify(user));
            } catch {}
            triggerToast(`${isNew ? 'Created' : 'Entered'} StudyMate ${user.role === 'tutor' ? 'Tutor Console' : 'Student Arena'}`);
          }}
          theme={theme}
        />
      ) : (
        <div className="screen-container">
          {activeRoom && (
            <LiveRoomModal
              session={activeRoom}
              role={currentUser.role}
              isPro={isPro}
              onOpenProModal={() => {
                setActiveRoom(null);
                setShowProModal(true);
              }}
              onExportSuccess={triggerToast}
              onComplete={(id) => {
                soundFX.playSuccess();
                if (isTutor) {
                  tutorHeap.current.delete(id);
                  setSessionsTaught((c) => c + 1);
                } else {
                  studentHeap.current.delete(id);
                  setCompletedCount((c) => c + 1);
                }
                syncQueues();
                triggerCelebration();
                setActiveRoom(null);
                triggerToast('Session completed');
              }}
              onClose={() => setActiveRoom(null)}
              theme={theme}
            />
          )}

          {/* STUDENT VIEWS */}
          {!isTutor && tab === 'primary' && (
            <StudentLearnView
              tasks={studentTasks}
              onComplete={(id: string) => {
                soundFX.playSuccess();
                studentHeap.current.delete(id);
                setCompletedCount((c) => c + 1);
                syncQueues();
                triggerCelebration();
                triggerToast('Study milestone completed');
              }}
              onDelete={(id: string) => {
                studentHeap.current.delete(id);
                syncQueues();
                triggerToast('Task removed');
              }}
              onEdit={(t: Task) => {
                setEditingTask(t);
                setShowTaskModal(true);
              }}
              onOpenNewTask={() => {
                setEditingTask(null);
                setShowTaskModal(true);
              }}
              onQuickCreateTask={(title: string) => {
                soundFX.playSuccess();
                studentHeap.current.insert({ id: Date.now().toString(), title, description: 'Quick Scratchpad', category: 'Self-Study', deadline: TODAY_ISO, time: '19:00', isFavorite: false, completed: false });
                syncQueues();
                triggerToast('Added to Study Checklist');
              }}
              onNavigate={handleTabSwitch}
              onLaunchRoom={(session: Task) => setActiveRoom(session)}
              onSwitchDemoRole={() => {
                const nextUser: StoredUser = { ...currentUser, id: 'demo-tutor', role: 'tutor' };
                setCurrentUser(nextUser);
                setTab('primary');
              }}
              isDemo={currentUser.id.startsWith('demo-')}
              isPro={isPro}
              onOpenProModal={() => setShowProModal(true)}
              soundEnabled={soundEnabled}
              onToggleSound={() => {
                const next = !soundEnabled;
                soundFX.enabled = next;
                setSoundEnabled(next);
              }}
              profile={profile}
              theme={theme}
              completedCount={completedCount}
            />
          )}

          {!isTutor && tab === 'studio' && (
            <AIStudioView
              isPro={isPro}
              onOpenProModal={() => setShowProModal(true)}
              onNotify={triggerToast}
              theme={theme}
            />
          )}

          {!isTutor && tab === 'secondary' && (
            <StudentTutorsView
              theme={theme}
              isPro={isPro}
              activeBookingsCount={activeBookingsCount}
              onOpenProModal={() => setShowProModal(true)}
              onBookPeer={(peer, subject, date, time) => {
                soundFX.playSuccess();
                studentHeap.current.insert({ id: `st-${Date.now()}`, title: `${subject} with ${peer.name}`, description: peer.type, category: peer.type === 'Peer Tutor' ? 'Tutoring' : 'StudyBuddy', deadline: date, time, isFavorite: true, completed: false });
                syncQueues();
                setTab('primary');
                triggerCelebration();
                triggerToast(`Booked ${subject} with ${peer.name}`);
              }}
            />
          )}

          {!isTutor && tab === 'tertiary' && (
            <CalendarView tasks={studentTasks} onEdit={(t: Task) => { setEditingTask(t); setShowTaskModal(true); }} theme={theme} />
          )}

          {/* TUTOR VIEWS */}
          {isTutor && tab === 'primary' && (
            <TutorConsoleView
              teachingSessions={tutorClasses}
              requests={requests}
              onAcceptRequest={(req: StudentRequest) => {
                soundFX.playSuccess();
                tutorHeap.current.insert({ id: `cls-${Date.now()}`, title: `1-on-1 Class: ${req.studentName} (${req.course})`, description: req.question, category: '1-on-1 Mentorship', deadline: req.date, time: req.time, isFavorite: true, completed: false });
                syncQueues();
                setRequests((prev) => prev.filter((r) => r.id !== req.id));
                triggerCelebration();
                triggerToast(`Accepted ${req.studentName}`);
              }}
              onDeclineRequest={(id: string) => setRequests((prev) => prev.filter((r) => r.id !== id))}
              onCompleteSession={(id: string) => {
                tutorHeap.current.delete(id);
                setSessionsTaught((c) => c + 1);
                syncQueues();
                triggerCelebration();
                triggerToast('Class logged');
              }}
              onLaunchTeachingRoom={(session: Task) => setActiveRoom(session)}
              onSwitchDemoRole={() => {
                const nextUser: StoredUser = { ...currentUser, id: 'demo-student', role: 'student' };
                setCurrentUser(nextUser);
                setTab('primary');
              }}
              isDemo={currentUser.id.startsWith('demo-')}
              soundEnabled={soundEnabled}
              onToggleSound={() => {
                const next = !soundEnabled;
                soundFX.enabled = next;
                setSoundEnabled(next);
              }}
              acceptingStudents={acceptingStudents}
              setAcceptingStudents={setAcceptingStudents}
              profile={profile}
              theme={theme}
              sessionsTaught={sessionsTaught}
            />
          )}

          {isTutor && tab === 'tertiary' && (
            <CalendarView tasks={tutorClasses} onEdit={() => {}} theme={theme} />
          )}

          {/* SHARED VIEWS: CHAT WITH FILE UPLOADS & UPGRADED PROFILE */}
          {tab === 'chat' && (
            <ChatView
              threads={isTutor ? tutorChats : studentChats}
              role={currentUser.role}
              onSendMessage={(id, msg, attachment) => {
                const updater = (prev: ChatThread[]) =>
                  prev.map((t) =>
                    t.id === id
                      ? {
                          ...t,
                          messages: [...t.messages, { id: Date.now().toString(), fromMe: true, text: msg, time: 'Just now', attachment }],
                        }
                      : t
                  );
                if (isTutor) setTutorChats(updater);
                else setStudentChats(updater);
              }}
              onReadThread={(id) => {
                const updater = (prev: ChatThread[]) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t));
                if (isTutor) setTutorChats(updater);
                else setStudentChats(updater);
              }}
              theme={theme}
            />
          )}

          {tab === 'profile' && (
            <ProfileView
              theme={theme}
              isDark={isDark}
              toggleTheme={() => setIsDark(!isDark)}
              profile={profile}
              setProfile={setProfile}
              role={currentUser.role}
              isPro={isPro}
              proReceipt={proReceipt}
              onOpenProModal={() => setShowProModal(true)}
              onSignOut={() => {
                setCurrentUser(null);
                try {
                  localStorage.removeItem('studymate_session_v7');
                } catch {}
              }}
              onNotify={triggerToast}
              completedCount={completedCount}
            />
          )}

          {showTaskModal && (
            <TaskFormModal
              taskToEdit={editingTask}
              onSave={(data: any) => {
                if (!data.title) return;
                if (editingTask) studentHeap.current.update({ ...data, id: editingTask.id });
                else studentHeap.current.insert({ ...data, id: Date.now().toString(), completed: false });
                syncQueues();
                setShowTaskModal(false);
                setEditingTask(null);
                triggerToast('Study task saved');
              }}
              onCancel={() => setShowTaskModal(false)}
              theme={theme}
            />
          )}

          {/* BOTTOM FLOATING GLASS NAVIGATION DOCK */}
          <div className="ios27-nav-wrapper">
            <div className="nav-bar" style={{ gridTemplateColumns: isTutor ? 'repeat(4, 1fr)' : 'repeat(6, 1fr)' }}>
              <button className={`nav-item ${tab === 'primary' ? 'active' : ''}`} onClick={() => handleTabSwitch('primary')}>
                <div className="nav-icon-pill">{isTutor ? <Icons.Console /> : <Icons.Learn />}</div>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>{isTutor ? 'Console' : 'Learn'}</span>
              </button>

              {!isTutor && (
                <button className={`nav-item ${tab === 'studio' ? 'active' : ''}`} onClick={() => handleTabSwitch('studio')}>
                  <div className="nav-icon-pill"><Icons.Studio /></div>
                  <span style={{ fontSize: '10px', fontWeight: 700 }}>AI Studio</span>
                </button>
              )}

              {!isTutor && (
                <button className={`nav-item ${tab === 'secondary' ? 'active' : ''}`} onClick={() => handleTabSwitch('secondary')}>
                  <div className="nav-icon-pill"><Icons.Tutors /></div>
                  <span style={{ fontSize: '10px', fontWeight: 700 }}>Tutors</span>
                </button>
              )}

              <button className={`nav-item ${tab === 'tertiary' ? 'active' : ''}`} onClick={() => handleTabSwitch('tertiary')}>
                <div className="nav-icon-pill"><Icons.Schedule /></div>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>Calendar</span>
              </button>

              <button className={`nav-item ${tab === 'chat' ? 'active' : ''}`} onClick={() => handleTabSwitch('chat')}>
                <div className="nav-icon-pill"><Icons.Chat /></div>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>Messages</span>
              </button>

              <button className={`nav-item ${tab === 'profile' ? 'active' : ''}`} onClick={() => handleTabSwitch('profile')}>
                <div className="nav-icon-pill"><Icons.Profile /></div>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>Profile</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
