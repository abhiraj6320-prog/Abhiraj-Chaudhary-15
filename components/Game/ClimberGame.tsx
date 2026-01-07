
import React, { useEffect, useRef, useState } from 'react';
import { GameLevel, Question, AvatarConfig } from '../../types';
import QuestionModal from './QuestionModal';
import { sounds } from '../../services/soundService';

interface ClimberGameProps {
  level: GameLevel;
  onExit: (score?: number, topics?: string[]) => void;
}

interface Star { x: number; y: number; size: number; speed: number; opacity: number; twinkleSpeed: number; layer: number; targetX?: number; targetY?: number; }
interface Nebula { x: number; y: number; radius: number; color: string; driftX: number; driftY: number; phase: number; scale: number; }
interface ShootingStar { x: number; y: number; vx: number; vy: number; length: number; opacity: number; active: boolean; color: string; }
interface TrailParticle { x: number; y: number; size: number; life: number; color: string; vx: number; vy: number; angle: number; length: number; }
interface JumpParticle { x: number; y: number; size: number; life: number; color: string; vx: number; vy: number; rotation: number; rotSpeed: number; }
interface HealParticle { x: number; y: number; size: number; life: number; color: string; vx: number; vy: number; }

interface HealthPod {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  question: Question;
}

const AVATAR_PRESETS: { name: string; config: AvatarConfig }[] = [
  { name: 'Nova', config: { bodyColor: '#f8fafc', visorColor: '#1e293b', auraColor: '#38bdf8', accessory: 'none', trailEffect: false, glowIntensity: 1 } },
  { name: 'Nebula', config: { bodyColor: '#d8b4fe', visorColor: '#4c1d95', auraColor: '#a78bfa', accessory: 'halo', trailEffect: true, glowIntensity: 1.5 } },
  { name: 'Solar', config: { bodyColor: '#fde68a', visorColor: '#92400e', auraColor: '#fbbf24', accessory: 'antenna', trailEffect: false, glowIntensity: 1 } },
  { name: 'Void', config: { bodyColor: '#334155', visorColor: '#0f172a', auraColor: '#94a3b8', accessory: 'wings', trailEffect: true, glowIntensity: 0.8 } },
];

const GRAVITY = 0.4;
const JUMP_FORCE = 12;
const BOOST_FORCE = 22;
const MAX_HEALTH = 100;
const HEALTH_PENALTY = 25;
const HEALTH_RESTORE = 30;

const ClimberGame: React.FC<ClimberGameProps> = ({ level, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showBonusQuestion, setShowBonusQuestion] = useState(false);
  const [activeBonusPod, setActiveBonusPod] = useState<HealthPod | null>(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(true);
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(AVATAR_PRESETS[0].config);
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(MAX_HEALTH);
  const [streak, setStreak] = useState(0);
  
  const playerY = useRef(0); 
  const playerVelocityY = useRef(0);
  const cameraY = useRef(0);
  const animationFrameId = useRef<number | undefined>(undefined);
  const trailParticles = useRef<TrailParticle[]>([]);
  const jumpParticles = useRef<JumpParticle[]>([]);
  const healParticles = useRef<HealParticle[]>([]);
  const boostEffectValue = useRef(0); 
  const damageEffectValue = useRef(0); 
  const healEffectValue = useRef(0); 
  const landingSquash = useRef(1); 

  const stars = useRef<Star[]>([]);
  const nebulae = useRef<Nebula[]>([]);
  const shootingStars = useRef<ShootingStar[]>([]);
  const healthPods = useRef<HealthPod[]>([]);
  const mouse = useRef({ x: 0, y: 0, prevX: 0, prevY: 0, speed: 0 });

  const PLATFORM_GAP = 200;
  const totalPlatforms = level.questions.length + 1;
  const currentMultiplier = 1 + (Math.floor(streak / 2) * 0.5);

  useEffect(() => {
    sounds.startAmbience();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isCustomizing && !showQuestion && !showBonusQuestion && !gameCompleted && !isGameOver) {
        if (Math.abs(playerVelocityY.current) < 2 || playerY.current % PLATFORM_GAP < 5) {
          playerVelocityY.current = JUMP_FORCE;
          sounds.playClick();
          landingSquash.current = 0.6; // Dramatic stretch on liftoff
          const px = window.innerWidth / 2;
          const py = window.innerHeight - 120; 
          for (let i = 0; i < 20; i++) {
            jumpParticles.current.push({
              x: px + (Math.random() - 0.5) * 20, 
              y: py, 
              size: Math.random() * 3 + 2, 
              life: 1.0, 
              color: avatarConfig.bodyColor,
              vx: (Math.random() - 0.5) * 12, 
              vy: Math.random() * 4 + 2,
              rotation: Math.random() * Math.PI * 2,
              rotSpeed: (Math.random() - 0.5) * 0.2
            });
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => { sounds.stopAmbience(); window.removeEventListener('keydown', handleKeyDown); };
  }, [isCustomizing, showQuestion, showBonusQuestion, gameCompleted, isGameOver, avatarConfig.bodyColor]);

  const drawPlayer = (ctx: CanvasRenderingContext2D, px: number, py: number, bounce: number, config: AvatarConfig, isMoving: boolean) => {
    // 1. Trail Particles (Longer, Luminous Streaks during Boost)
    trailParticles.current = trailParticles.current.filter(p => p.life > 0);
    trailParticles.current.forEach(p => { 
      p.life -= 0.02; p.x += p.vx; p.y += p.vy; 
      const isBoosting = boostEffectValue.current > 0.1;
      ctx.globalAlpha = p.life * (isBoosting ? 1.0 : 0.6); 
      
      const length = p.length * (isBoosting ? 3 : 1);
      ctx.strokeStyle = p.color; 
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * length, p.y - p.vy * length);
      ctx.stroke();
    });

    // 2. Jump Particles (Angular Bursts)
    jumpParticles.current = jumpParticles.current.filter(p => p.life > 0);
    jumpParticles.current.forEach(p => {
      p.life -= 0.03; p.x += p.vx; p.y += p.vy; p.rotation += p.rotSpeed;
      ctx.globalAlpha = p.life * 0.9;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size); // Angular square particles
      ctx.restore();
    });

    // 3. Heal Particles
    healParticles.current = healParticles.current.filter(p => p.life > 0);
    healParticles.current.forEach(p => {
      p.life -= 0.02; p.x += p.vx; p.y += p.vy; ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Trail Emission
    if (config.trailEffect || boostEffectValue.current > 0.1) {
      if (Math.random() > (boostEffectValue.current > 0 ? 0.1 : 0.4)) {
        trailParticles.current.push({ 
          x: px + (Math.random() - 0.5) * 15, 
          y: py + bounce, 
          size: Math.random() * 2 + 1, 
          life: 1.0, 
          color: boostEffectValue.current > 0.5 ? '#fff' : config.bodyColor, 
          vx: (Math.random() - 0.5) * 0.5, 
          vy: Math.random() * 2 + 1,
          angle: Math.random() * Math.PI * 2,
          length: Math.random() * 5 + 2
        });
      }
    }

    // Squash and Stretch Feedback
    landingSquash.current += (1 - landingSquash.current) * 0.12;
    const sWidth = 36 / landingSquash.current;
    const sHeight = 45 * landingSquash.current;
    const sX = px - sWidth / 2;
    const sY = py - sHeight + bounce;

    // Aura Rendering
    const auraColor = config.auraColor.startsWith('rgba') ? config.auraColor : `rgba(${parseInt(config.auraColor.slice(1,3), 16)}, ${parseInt(config.auraColor.slice(3,5), 16)}, ${parseInt(config.auraColor.slice(5,7), 16)}, 0.3)`;
    const auraRadius = (70 * config.glowIntensity) * (1 + boostEffectValue.current * 1.5 + healEffectValue.current);
    const aura = ctx.createRadialGradient(px, sY + sHeight/2, 0, px, sY + sHeight/2, auraRadius);
    if (healEffectValue.current > 0) {
      aura.addColorStop(0, `rgba(16, 185, 129, ${0.4 + healEffectValue.current * 0.4})`);
    } else {
      aura.addColorStop(0, boostEffectValue.current > 0 ? `rgba(255, 255, 255, ${0.4 + boostEffectValue.current * 0.4})` : auraColor); 
    }
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(px, sY + sHeight/2, auraRadius, 0, Math.PI * 2); ctx.fill();

    // Body Rendering
    ctx.shadowBlur = (15 * config.glowIntensity) * (1 + boostEffectValue.current * 2); 
    ctx.shadowColor = boostEffectValue.current > 0.5 ? '#fff' : config.bodyColor;
    ctx.fillStyle = config.bodyColor;
    ctx.beginPath(); ctx.roundRect(sX, sY, sWidth, sHeight, 10); ctx.fill(); ctx.shadowBlur = 0;
    
    // Visor
    ctx.fillStyle = config.visorColor; 
    ctx.beginPath(); 
    ctx.roundRect(sX + 5, sY + 6, sWidth - 10, sHeight/2.8, 4); 
    ctx.fill();

    // Accessory Handling
    if (config.accessory === 'antenna') { ctx.strokeStyle = config.bodyColor; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, sY); ctx.lineTo(px, sY - 12 * landingSquash.current); ctx.stroke(); ctx.fillStyle = auraColor.replace('0.3', '1'); ctx.beginPath(); ctx.arc(px, sY - 12 * landingSquash.current, 3, 0, Math.PI * 2); ctx.fill(); }
    if (config.accessory === 'halo') { ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, sY - 8, 20 / landingSquash.current, 4 * landingSquash.current, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (config.accessory === 'wings') { 
        ctx.fillStyle = config.bodyColor; ctx.globalAlpha = 0.5;
        const wingExt = 30 / landingSquash.current;
        ctx.beginPath(); ctx.moveTo(px - 18, sY + sHeight/2); ctx.quadraticCurveTo(px - wingExt, sY - 10, px - wingExt + 5, sY + sHeight); ctx.fill();
        ctx.beginPath(); ctx.moveTo(px + 18, sY + sHeight/2); ctx.quadraticCurveTo(px + wingExt, sY - 10, px + wingExt - 5, sY + sHeight); ctx.fill();
        ctx.globalAlpha = 1.0;
    }

    // Dynamic Thruster Flame
    if (isMoving || boostEffectValue.current > 0) {
        const flameHeight = (45 + boostEffectValue.current * 70) * (Math.random() * 0.3 + 0.85);
        const flame = ctx.createLinearGradient(px, py + bounce, px, py + flameHeight + bounce);
        flame.addColorStop(0, boostEffectValue.current > 0.4 ? '#fff' : '#fbbf24'); 
        flame.addColorStop(1, 'transparent');
        ctx.fillStyle = flame; 
        ctx.beginPath(); 
        ctx.moveTo(px - 8, py + bounce); 
        ctx.lineTo(px, py + flameHeight + bounce); 
        ctx.lineTo(px + 8, py + bounce); 
        ctx.fill();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false }); if (!ctx) return;

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; initBackground(); };
    const initBackground = () => {
      stars.current = Array.from({ length: 250 }, () => ({ 
        x: Math.random() * canvas.width, y: Math.random() * canvas.height, size: Math.random() * 2 + 0.5, speed: Math.random() * 0.2 + 0.05, 
        opacity: Math.random() * 0.8 + 0.2, twinkleSpeed: Math.random() * 0.03 + 0.01, layer: Math.floor(Math.random() * 3) 
      }));
      nebulae.current = Array.from({ length: 8 }, () => ({ 
        x: Math.random() * canvas.width, y: Math.random() * canvas.height, radius: Math.random() * 400 + 200, color: `hsla(${Math.random() * 60 + 240}, 80%, 60%, 0.08)`, 
        driftX: (Math.random() - 0.5) * 0.1, driftY: (Math.random() - 0.5) * 0.1, phase: Math.random() * Math.PI * 2, scale: 1
      }));
      shootingStars.current = Array.from({ length: 6 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, length: 0, opacity: 0, active: false, color: 'white' }));
      healthPods.current = [];
      for (let i = 1; i < totalPlatforms - 1; i++) {
        if (Math.random() > 0.4) {
          healthPods.current.push({
            id: `pod-${i}`, x: canvas.width / 2 + (Math.random() - 0.5) * 400, y: i * PLATFORM_GAP + PLATFORM_GAP / 2, collected: false,
            question: {
              id: `hp-${i}`, question: `Repair Protocol: Solve to Restore Health. If x + ${Math.floor(Math.random()*20)} = ${Math.floor(Math.random()*40)}, what is x?`,
              options: ['12', '15', '18', '20'], correctAnswerIndex: 0, hint: "Subtract the number from both sides.", topic: "Simple Equations"
            }
          });
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      const time = Date.now(); const mx = (mouse.current.x - canvas.width / 2); const my = (mouse.current.y - canvas.height / 2);
      if (boostEffectValue.current > 0) boostEffectValue.current -= 0.02;
      if (damageEffectValue.current > 0) damageEffectValue.current -= 0.025;
      if (healEffectValue.current > 0) healEffectValue.current -= 0.02;

      ctx.save();
      if (damageEffectValue.current > 0) ctx.translate((Math.random() - 0.5) * 15 * damageEffectValue.current, (Math.random() - 0.5) * 15 * damageEffectValue.current);
      
      ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.filter = 'blur(100px)'; 
      nebulae.current.forEach(n => { 
        n.x += n.driftX; n.y += n.driftY; n.phase += 0.005; n.scale = 1 + Math.sin(n.phase) * 0.1;
        const ox = mx * 0.05; const oy = (n.y + cameraY.current * 0.1 + my * 0.05) % (canvas.height + n.radius * 2) - n.radius; 
        ctx.globalAlpha = (0.5 + Math.sin(n.phase) * 0.2); ctx.fillStyle = n.color; ctx.beginPath(); ctx.arc(n.x + ox, oy, n.radius * n.scale, 0, Math.PI * 2); ctx.fill(); 
      }); 
      ctx.filter = 'none'; ctx.globalAlpha = 1.0;

      stars.current.forEach(star => { 
        const parallaxFactor = (star.layer + 1) * 0.02; 
        let sx = (star.x + mx * parallaxFactor + canvas.width) % canvas.width; 
        let sy = (star.y + cameraY.current * parallaxFactor + my * parallaxFactor + canvas.height) % canvas.height; 
        ctx.globalAlpha = star.opacity * (0.4 + Math.sin(time * star.twinkleSpeed + star.x) * 0.6); ctx.fillStyle = 'white'; 
        ctx.beginPath(); ctx.arc(sx, sy, star.size, 0, Math.PI * 2); ctx.fill(); 
      }); ctx.globalAlpha = 1.0;

      shootingStars.current.forEach(ss => {
        if (!ss.active && Math.random() < 0.005) {
          ss.active = true; sounds.playTwinkle();
          ss.x = Math.random() * canvas.width; ss.y = -50;
          ss.vx = (Math.random() - 0.5) * 10; ss.vy = Math.random() * 15 + 5;
          ss.length = Math.random() * 100 + 50; ss.opacity = 1;
        }
        if (ss.active) {
          ss.x += ss.vx; ss.y += ss.vy; ss.opacity -= 0.01;
          if (ss.opacity <= 0) ss.active = false;
          ctx.strokeStyle = `rgba(255, 255, 255, ${ss.opacity})`;
          ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ss.x, ss.y); ctx.lineTo(ss.x - ss.vx, ss.y - ss.vy); ctx.stroke();
        }
      });

      healthPods.current.forEach(pod => {
        if (pod.collected) return;
        const py = canvas.height - 100 - pod.y + cameraY.current;
        const float = Math.sin(time / 400 + parseInt(pod.id.split('-')[1] || '0')) * 15;
        const glow = ctx.createRadialGradient(pod.x, py + float, 0, pod.x, py + float, 40);
        glow.addColorStop(0, 'rgba(16, 185, 129, 0.4)'); glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(pod.x, py + float, 40, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#10b981'; ctx.shadowBlur = 10; ctx.shadowColor = '#10b981';
        ctx.beginPath(); ctx.roundRect(pod.x - 5, py + float - 15, 10, 30, 5); ctx.roundRect(pod.x - 15, py + float - 5, 30, 10, 5); ctx.fill(); ctx.shadowBlur = 0;
        if (!isCustomizing && !showQuestion && !showBonusQuestion) {
          const px = canvas.width / 2;
          const py_player = playerY.current;
          const dist = Math.sqrt((pod.x - px)**2 + (pod.y - py_player)**2);
          if (dist < 45) { pod.collected = true; setActiveBonusPod(pod); setShowBonusQuestion(true); sounds.playTwinkle(); }
        }
      });

      for (let i = 0; i < totalPlatforms; i++) { 
        const py = canvas.height - 100 - (i * PLATFORM_GAP) + cameraY.current; 
        const width = i === 0 || i === totalPlatforms - 1 ? 300 : 180; 
        const x = canvas.width / 2 - width / 2; const isActive = i === currentQuestionIndex; const isPassed = i < currentQuestionIndex; 
        const grad = ctx.createLinearGradient(x, py, x, py + 20); 
        if (isActive) { grad.addColorStop(0, '#34d399'); grad.addColorStop(1, '#059669'); } 
        else if (isPassed) { grad.addColorStop(0, '#818cf8'); grad.addColorStop(1, '#4f46e5'); } 
        else { grad.addColorStop(0, '#475569'); grad.addColorStop(1, '#1e293b'); } 
        ctx.fillStyle = grad; ctx.shadowBlur = isActive ? 20 : 0; ctx.shadowColor = '#34d399'; 
        ctx.beginPath(); ctx.roundRect(x, py, width, 20, 10); ctx.fill(); ctx.shadowBlur = 0; 
      }
      
      const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
      if (!isCustomizing && !showQuestion && !showBonusQuestion && !gameCompleted && !isGameOver) {
        playerVelocityY.current -= GRAVITY; 
        const oldY = playerY.current; 
        playerY.current += playerVelocityY.current;
        
        const maxHeight = (totalPlatforms - 1) * PLATFORM_GAP;
        if (playerY.current > maxHeight) { 
          playerY.current = maxHeight; 
          playerVelocityY.current = 0; 
        }
        if (playerY.current <= 0) { 
          playerY.current = 0; 
          playerVelocityY.current = 0; 
        }

        for (let i = 0; i < totalPlatforms; i++) {
          const platformTop = i * PLATFORM_GAP;
          if (playerVelocityY.current <= 0 && oldY >= platformTop && playerY.current <= platformTop) { 
            playerY.current = platformTop; 
            playerVelocityY.current = 0; 
            if (oldY > platformTop + 5) {
              landingSquash.current = 1.4; // Intense squash on landing
              sounds.playClick();
              // Small dust ripple particles on landing
              for (let d = 0; d < 8; d++) {
                jumpParticles.current.push({
                  x: canvas.width / 2 + (Math.random() - 0.5) * 40,
                  y: canvas.height - 120 - platformTop + cameraY.current,
                  size: Math.random() * 2 + 1,
                  life: 0.6,
                  color: 'rgba(255,255,255,0.4)',
                  vx: (Math.random() - 0.5) * 4,
                  vy: -Math.random() * 2,
                  rotation: Math.random() * Math.PI,
                  rotSpeed: 0.1
                });
              }
            }
          }
        }
      }

      cameraY.current = lerp(cameraY.current, playerY.current + 50, 0.08);
      if (!isCustomizing) { 
        const px = canvas.width / 2; const py = canvas.height - 120 - playerY.current + cameraY.current; 
        const bounce = Math.sin(time / 200) * 8; const moving = Math.abs(playerVelocityY.current) > 0.5; 
        drawPlayer(ctx, px, py, bounce, avatarConfig, moving); 
      }
      ctx.restore();

      if (boostEffectValue.current > 0) { ctx.globalAlpha = boostEffectValue.current * 0.2; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      if (damageEffectValue.current > 0) { ctx.globalAlpha = damageEffectValue.current * 0.3; ctx.fillStyle = '#f00'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      if (healEffectValue.current > 0) { ctx.globalAlpha = healEffectValue.current * 0.3; ctx.fillStyle = '#10b981'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.globalAlpha = 1.0;
      animationFrameId.current = requestAnimationFrame(render);
    };
    render();
    return () => { window.removeEventListener('resize', resize); if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current); };
  }, [currentQuestionIndex, totalPlatforms, isCustomizing, avatarConfig, showQuestion, showBonusQuestion, gameCompleted, isGameOver, PLATFORM_GAP]);

  const handleStartGame = () => {
    sounds.playClick();
    setIsCustomizing(false);
    setTimeout(() => { setShowQuestion(true); }, 1500);
  };

  const handleCorrect = () => {
    setShowQuestion(false); 
    sounds.playCorrect(); 
    sounds.playBoost(); 
    
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    const bonusMultiplier = 1 + (Math.floor(nextStreak / 2) * 0.5);
    setScore(prev => prev + Math.round(100 * bonusMultiplier));
    
    boostEffectValue.current = 1.0; 
    playerVelocityY.current = BOOST_FORCE;
    landingSquash.current = 0.5; // Extreme stretch during boost
    const nextIndex = currentQuestionIndex + 1;
    setTimeout(() => { 
      if (nextIndex < level.questions.length) { 
        setCurrentQuestionIndex(nextIndex); 
        setShowQuestion(true); 
      } else { 
        setGameCompleted(true); 
      } 
    }, 1500);
  };

  const handleBonusCorrect = () => {
    setShowBonusQuestion(false); setActiveBonusPod(null); sounds.playHeal(); healEffectValue.current = 1.0;
    setHealth(prev => Math.min(MAX_HEALTH, prev + HEALTH_RESTORE)); setScore(prev => prev + 50);
    const px = window.innerWidth / 2; const py = window.innerHeight / 2;
    for (let i = 0; i < 20; i++) {
      healParticles.current.push({
        x: px, y: py, size: Math.random() * 5 + 2, life: 1.0, color: '#10b981', vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10
      });
    }
  };

  const handleIncorrect = () => {
    sounds.playIncorrect(); 
    damageEffectValue.current = 1.0; 
    setStreak(0);
    setHealth(prev => Math.max(0, prev - HEALTH_PENALTY)); 
    if (health - HEALTH_PENALTY <= 0) { setShowQuestion(false); setIsGameOver(true); }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950">
      <canvas ref={canvasRef} className="block cursor-default" />
      {!isCustomizing && (
        <div className="absolute top-0 left-0 w-full p-6 flex flex-col md:flex-row justify-between items-start pointer-events-none gap-4">
          <div className="flex flex-col gap-3">
            <div className="glass p-4 rounded-2xl pointer-events-auto border-violet-500/20 shadow-2xl backdrop-blur-md">
              <h2 className="text-sm font-bold uppercase tracking-wider text-violet-200">Current Mission</h2>
              <p className="text-lg font-black text-white">{level.title}</p>
            </div>
            <div className="glass p-4 rounded-2xl pointer-events-auto border-rose-500/20 shadow-2xl backdrop-blur-md w-64">
              <div className="flex justify-between items-center mb-1.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-rose-300">Hull Integrity</h2>
                <span className="text-[10px] font-black text-white">{health}%</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden"><div className={`h-full transition-all duration-500 rounded-full ${health > 50 ? 'bg-emerald-500' : health > 25 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${health}%` }} /></div>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="glass p-4 rounded-2xl pointer-events-auto border-cyan-500/20 shadow-2xl backdrop-blur-md flex flex-col items-end relative overflow-hidden">
              <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-200">Ascent Score</h2>
              <p className="text-2xl font-black text-white tabular-nums">{score.toLocaleString()}</p>
              {currentMultiplier > 1 && (
                <div className="absolute top-2 right-2 flex items-center gap-1 animate-bounce">
                  <span className="text-[10px] font-black bg-cyan-400 text-slate-950 px-1.5 py-0.5 rounded uppercase">x{currentMultiplier.toFixed(1)} Thrust</span>
                </div>
              )}
            </div>
            <button onClick={() => onExit()} className="pointer-events-auto px-6 py-3 glass hover:bg-red-500/10 transition-all rounded-2xl text-xs font-black uppercase text-white/70 h-fit self-start">Abort Mission</button>
          </div>
        </div>
      )}
      {isCustomizing && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="max-w-6xl w-full mx-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="flex flex-col items-center justify-center space-y-8">
              <h3 className="text-sm font-black uppercase tracking-[0.4em] text-cyan-400">Appearance Engine</h3>
              <div className="relative w-80 h-80 rounded-[60px] glass border-white/10 flex items-center justify-center overflow-hidden shadow-3xl bg-slate-950/40"><PreviewAvatar config={avatarConfig} playerDrawer={drawPlayer} /></div>
              <p className="text-slate-400 font-medium text-center italic max-w-xs">Your spaceship evolves with your prowess. Customize your aura signature color.</p>
            </div>
            <div className="glass rounded-[40px] p-8 border-white/10 shadow-2xl h-[85vh] overflow-y-auto custom-scrollbar">
              <h2 className="text-4xl font-black font-display mb-8 tracking-tighter">Ascent <span className="text-violet-400">Gear</span></h2>
              <div className="space-y-8">
                <div>
                  <label className="text-xs font-black uppercase tracking-widest text-slate-500 mb-4 block">Class Presets</label>
                  <div className="grid grid-cols-2 gap-3">
                    {AVATAR_PRESETS.map((p) => (
                      <button key={p.name} onClick={() => { sounds.playClick(); setAvatarConfig(p.config); }} className={`p-3 rounded-2xl border transition-all flex items-center gap-3 font-bold text-sm ${avatarConfig.bodyColor === p.config.bodyColor ? 'bg-white text-slate-950 border-white shadow-xl' : 'bg-slate-900/50 border-white/5 text-slate-400 hover:border-white/20'}`}><div className="w-4 h-4 rounded-full" style={{ backgroundColor: p.config.bodyColor }} />{p.name}</button>
                    ))}
                  </div>
                </div>
                <div className="p-6 rounded-3xl bg-violet-600/10 border border-violet-500/20 space-y-6">
                   <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-200">Cosmic Trail</span>
                    <button onClick={() => { sounds.playClick(); setAvatarConfig({ ...avatarConfig, trailEffect: !avatarConfig.trailEffect }); }} className={`w-12 h-6 rounded-full p-1 transition-colors flex items-center ${avatarConfig.trailEffect ? 'bg-emerald-500' : 'bg-slate-800'}`}><div className={`w-4 h-4 rounded-full bg-white transition-transform ${avatarConfig.trailEffect ? 'translate-x-6' : 'translate-x-0'}`} /></button>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-bold text-slate-200 block mb-2">Aura Signature Color</label>
                    <div className="flex items-center gap-4">
                      <input type="color" value={avatarConfig.auraColor.startsWith('rgba') ? '#8b5cf6' : avatarConfig.auraColor} onChange={(e) => setAvatarConfig({ ...avatarConfig, auraColor: e.target.value })} className="w-12 h-12 rounded-xl bg-slate-900 border-none cursor-pointer" />
                      <span className="text-xs font-mono text-slate-500">{avatarConfig.auraColor}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <span className="text-sm font-bold text-slate-200">Glow Intensity</span>
                    <input type="range" min="0.5" max="2.5" step="0.1" value={avatarConfig.glowIntensity} onChange={(e) => setAvatarConfig({ ...avatarConfig, glowIntensity: parseFloat(e.target.value) })} className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500" />
                  </div>
                </div>
                <button onClick={handleStartGame} className="w-full py-5 bg-gradient-to-r from-cyan-500 to-violet-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-violet-600/30">Confirm Configuration</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showQuestion && <QuestionModal question={level.questions[currentQuestionIndex]} onCorrect={handleCorrect} onIncorrect={handleIncorrect} />}
      {showBonusQuestion && activeBonusPod && <QuestionModal question={activeBonusPod.question} onCorrect={handleBonusCorrect} onIncorrect={() => { sounds.playIncorrect(); damageEffectValue.current = 1.0; setShowBonusQuestion(false); setActiveBonusPod(null); }} />}
      {gameCompleted && <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-2xl animate-in zoom-in duration-300"><div className="text-center p-12 glass rounded-[50px] max-w-lg border-emerald-500/30 shadow-2xl"><h2 className="text-5xl font-black mb-4 font-display text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300 tracking-tight text-center">MISSION SUCCESS</h2><button onClick={() => onExit(score, Array.from(new Set(level.questions.map(q => q.topic))))} className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-500/30">Return to Base</button></div></div>}
      {isGameOver && <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 backdrop-blur-2xl animate-in zoom-in duration-300"><div className="text-center p-12 glass rounded-[50px] max-w-lg border-rose-500/30 shadow-2xl"><h2 className="text-5xl font-black mb-4 font-display text-rose-400 tracking-tight">CRITICAL FAILURE</h2><button onClick={() => onExit()} className="w-full py-5 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-rose-600/30">Back to Hangar</button></div></div>}
    </div>
  );
};

const PreviewAvatar: React.FC<{ config: AvatarConfig, playerDrawer: any }> = ({ config, playerDrawer }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    let frame: number;
    const render = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); const bounce = Math.sin(Date.now() / 300) * 12; playerDrawer(ctx, canvas.width/2, canvas.height/2 + 30, bounce, config, true); frame = requestAnimationFrame(render); };
    render(); return () => cancelAnimationFrame(frame);
  }, [config, playerDrawer]);
  return <canvas ref={canvasRef} width={320} height={320} className="w-full h-full" />;
};

export default ClimberGame;
