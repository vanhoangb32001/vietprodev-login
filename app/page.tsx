"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

type FallingItem = {
  id: number;
  char: string;
  x: number;
  y: number;
  size: number;
  speed: number;
};

type FlyingAnim = {
  id: number;
  char: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};

const ALPHANUM = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export default function Home() {
  const gameRef = useRef<HTMLDivElement | null>(null);
  const usernameRef = useRef<HTMLInputElement | null>(null);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<FallingItem[]>([]);
  const [anims, setAnims] = useState<FlyingAnim[]>([]);
  const [basketX, setBasketX] = useState<number>(200);
  const basketXRef = useRef<number>(200);
  const basketWidth = 40;
  const basketHeight = 24;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [active, setActive] = useState<"username" | "password">("username");
  const [showPassword, setShowPassword] = useState(false);
  const activeRef = useRef<"username" | "password">("username");
  const processedItemsRef = useRef(new Set<number>());

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const spawnTimeoutRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    scheduleSpawn();
    startLoop();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (spawnTimeoutRef.current) clearTimeout(spawnTimeoutRef.current);
    };
    
  }, []);

  useEffect(() => {
    if (active === "username" && username.length > 6) {
      setActive("password");
      activeRef.current = "password";
      passwordRef.current?.focus();
    }
  }, [username, active]);

  function scheduleSpawn() {
    const delay = 500 + Math.random() * 500;
    spawnTimeoutRef.current = window.setTimeout(() => {
      spawnItem();
      scheduleSpawn();
    }, delay);
  }

  function spawnItem() {
    const gameRect = gameRef.current?.getBoundingClientRect();
    if (!gameRect) return;
    const id = nextIdRef.current++;
    const x = Math.random() * (gameRect.width - 24) + 12;
    const size = 20 + Math.random() * 14;
    const speed = 60 + Math.random() * 140;
    const char = ALPHANUM.charAt(Math.floor(Math.random() * ALPHANUM.length));
    setItems((s) => [...s, { id, char, x, y: -size, size, speed }]);
  }

  function startLoop() {
    function loop(t: number) {
      if (lastTimeRef.current == null) lastTimeRef.current = t;
      const dt = (t - lastTimeRef.current) / 1000;
      lastTimeRef.current = t;

      setItems((prev) => {
        const gameRect = gameRef.current?.getBoundingClientRect();
        const height = gameRect ? gameRect.height : 400;
        const newItems: FallingItem[] = [];
        for (const it of prev) {
          const newY = it.y + it.speed * dt;
          const basketBottom = height - 8;
          const basketTop = basketBottom - basketHeight;
          const basketLeft = basketXRef.current - basketWidth / 2;
          const basketRight = basketXRef.current + basketWidth / 2;
          const itemCenterX = it.x;
          const itemBottomY = newY + it.size / 2;

          if (itemBottomY > basketTop - 20 && itemBottomY < basketBottom + 20) {
            console.log(`Item ${it.char}: pos=(${itemCenterX.toFixed(1)}, ${itemBottomY.toFixed(1)}), basket=(${basketLeft.toFixed(1)}-${basketRight.toFixed(1)}, ${basketTop.toFixed(1)}-${basketBottom.toFixed(1)})`);
          }

          const caught =
            itemBottomY >= basketTop &&
            itemBottomY <= basketBottom + 5 &&
            itemCenterX >= basketLeft &&
            itemCenterX <= basketRight;

          if (caught) {
            console.log(`CAUGHT: ${it.char} at (${itemCenterX}, ${itemBottomY}) - basket: ${basketLeft}-${basketRight}, ${basketTop}-${basketBottom}`);
            if (!processedItemsRef.current.has(it.id)) {
              processedItemsRef.current.add(it.id);
              handleCatch(it, { x: itemCenterX, y: itemBottomY });
            }
            continue;
          }

          if (newY - it.size > height + 40) {
            
            processedItemsRef.current.delete(it.id);
            continue;
          }

          newItems.push({ ...it, y: newY });
        }
        return newItems;
      });

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
  }

  function handleCatch(item: FallingItem, pos: { x: number; y: number }) {
    console.log(`=== handleCatch START: ${item.char} -> ${activeRef.current} ===`);
    if (activeRef.current === "username") {
      console.log(`About to update username...`);
      setUsername((u) => {
        console.log(`Username before: '${u}', adding: '${item.char}'`);
        const newValue = u + item.char;
        console.log(`Username after: '${newValue}'`);
        return newValue;
      });
    } else {
      console.log(`About to update password...`);
      setPassword((p) => {
        console.log(`Password before: ${p.length} chars, adding: '${item.char}'`);
        const newValue = p + item.char;
        console.log(`Password after: ${newValue.length} chars`);
        return newValue;
      });
    }

    const targetRef = activeRef.current === "username" ? usernameRef.current : passwordRef.current;
    if (gameRef.current && targetRef) {
      const gameRect = gameRef.current.getBoundingClientRect();
      const inputRect = targetRef.getBoundingClientRect();

      const startX = gameRect.left + pos.x;
      const startY = gameRect.top + pos.y;
      const endX = inputRect.left + inputRect.width - 12;
      const endY = inputRect.top + inputRect.height / 2;

      const animId = Date.now() + Math.floor(Math.random() * 1000);
      setAnims((a) => [...a, { id: animId, char: item.char, startX, startY, endX, endY }]);

      setTimeout(() => {
        setAnims((a) => a.filter((x) => x.id !== animId));
      }, 600);
    }
  }

  function handleMouseMove(e: React.MouseEvent) {
    const rect = gameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const clamped = Math.max(0, Math.min(rect.width, x));
    console.log(`Mouse: ${clamped.toFixed(1)}, rect.width: ${rect.width}`);
    setBasketX(clamped);
    basketXRef.current = clamped;
  }

  function handleTouchMove(e: React.TouchEvent) {
    const rect = gameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.touches[0].clientX - rect.left;
    const clamped = Math.max(0, Math.min(rect.width, x));
    setBasketX(clamped);
    basketXRef.current = clamped;
  }

  function clearAll() {
    setUsername("");
    setPassword("");
    setItems([]);
    processedItemsRef.current.clear();
  }

  function onLogin() {
    alert(`Logging in with ${username} / ${"*".repeat(password.length)}`);
  }

  return (
    <div className="min-h-screen text-zinc-100 font-sans flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-purple-800/10 via-transparent to-cyan-800/10"></div>
      
      
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: 'linear-gradient(rgba(0,255,195,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,195,0.1) 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }}></div>
      
      <div className="relative w-full max-w-5xl">
        
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
            VietProDev Login
          </h1>
          <p className="text-slate-400 text-sm tracking-widest font-mono">QUANTUM SECURITY • CATCH THE FUTURE</p>
        </div>
        
        <div className="rounded-3xl backdrop-blur-xl bg-gradient-to-br from-slate-900/60 via-slate-800/40 to-slate-900/60 border border-cyan-500/20 p-8 shadow-2xl relative">
          
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 blur-xl"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
          <div className="lg:col-span-2">
            <div
              ref={gameRef}
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              className="relative h-80 w-full overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-950/80 to-slate-900/60 backdrop-blur-sm"
            >
              
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none"></div>
              
              
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-60 animate-pulse"></div>

              
              {items.map((it) => (
                <div
                  key={it.id}
                  style={{
                    left: it.x - it.size / 2,
                    top: it.y - it.size / 2,
                    width: it.size,
                    height: it.size,
                    lineHeight: `${it.size}px`,
                  }}
                  className="absolute flex items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 via-purple-400 to-pink-400 text-black font-bold text-sm shadow-lg shadow-cyan-500/25"
                >
                  {it.char}
                </div>
              ))}

              
              <div
                className="absolute pointer-events-none"
                style={{ left: `${Math.max(0, basketX - basketWidth / 2)}px`, bottom: 8 }}
              >
                <div
                  style={{ width: basketWidth, fontSize: '24px' }}
                  className="h-8 rounded-xl backdrop-blur-sm flex items-center justify-center "
                >
                  🧺
                </div>
              </div>

              
              {anims.map((a) => (
                <FlyingChar key={a.id} anim={a} />
              ))}

              
              <div className="absolute left-4 top-4 text-sm font-bold tracking-wider bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">QUANTUM CATCH</div>
            </div>
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div className={`px-4 py-2 rounded-full border transition-all duration-300 ${active === "username" ? "border-cyan-400 text-cyan-400 bg-cyan-400/10 shadow-lg shadow-cyan-400/20" : "border-slate-600 text-slate-400"}`}>
                Username Target
              </div>
              <div className={`px-4 py-2 rounded-full border transition-all duration-300 ${active === "password" ? "border-pink-400 text-pink-400 bg-pink-400/10 shadow-lg shadow-pink-400/20" : "border-slate-600 text-slate-400"}`}>
                Password Target
              </div>
              <div className="ml-auto text-xs text-slate-500 font-mono">MOVE CURSOR TO CONTROL</div>
            </div>
          </div>

          <div className="lg:col-span-1 flex flex-col gap-6">
            <div className="flex flex-col space-y-2">
              <label className="text-xs text-cyan-400 font-semibold tracking-wide uppercase">Access Code</label>
              <input
                ref={usernameRef}
                value={username}
                onChange={(e) => setUsername(e.target.value.toUpperCase())}
                onFocus={() => {
                  setActive("username");
                  activeRef.current = "username";
                }}
                className="w-full rounded-xl border border-cyan-500/30 bg-slate-900/50 backdrop-blur-sm px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300 font-mono"
                placeholder="ENTER SEQUENCE"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs text-pink-400 font-semibold tracking-wide uppercase">Security Key</label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => {
                    setActive("password");
                    activeRef.current = "password";
                  }}
                  className="w-full rounded-xl border border-pink-500/30 bg-slate-900/50 backdrop-blur-sm px-4 py-3 pr-12 text-white outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/20 transition-all duration-300 font-mono"
                  placeholder="CLASSIFIED"
                  type={showPassword ? "text" : "password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pink-400 transition-colors duration-200"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={clearAll}
                className="flex-1 rounded-xl border border-slate-600 bg-slate-800/50 backdrop-blur-sm px-6 py-3 text-slate-300 hover:bg-slate-700/50 hover:border-slate-500 transition-all duration-300 font-semibold"
              >
                Reset
              </button>
              <button
                onClick={onLogin}
                className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 px-6 py-3 font-bold text-black hover:shadow-lg hover:shadow-cyan-500/25 transition-all duration-300 transform hover:scale-[1.02]"
              >
                Initialize
              </button>
            </div>

            
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FlyingChar({ anim }: { anim: FlyingAnim }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const el = ref.current;
    el.style.left = `${anim.startX}px`;
    el.style.top = `${anim.startY}px`;
    requestAnimationFrame(() => {
      el.style.transform = `translate(${anim.endX - anim.startX}px, ${anim.endY - anim.startY}px) scale(0.7)`;
      el.style.opacity = "0";
    });
  }, [anim]);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed z-50 rounded-lg bg-gradient-to-br from-cyan-400 via-purple-400 to-pink-400 text-black font-bold flex items-center justify-center shadow-lg shadow-cyan-500/25"
      style={{
        width: 28,
        height: 28,
        lineHeight: "28px",
        transform: "translate(0,0)",
        transition: "transform 0.55s cubic-bezier(.2,.8,.2,1), opacity 0.55s ease-out",
      }}
    >
      {anim.char}
    </div>
  );
}

