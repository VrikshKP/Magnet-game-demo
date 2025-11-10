"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import confetti from "canvas-confetti";

// Flappy Garry - Inspired by Flappy Bird with YC orange theme
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const BIRD_SIZE = 40;
const PIPE_WIDTH = 60;
const PIPE_GAP = 180;
const GRAVITY = 0.5;
const JUMP_STRENGTH = -8;
const PIPE_SPEED = 3;
const COINS_PER_PIPE = 10;

type Bird = {
  y: number;
  velocity: number;
};

type Pipe = {
  x: number;
  topHeight: number;
  passed: boolean;
};

export default function FlappyGarryPage() {
  const [bird, setBird] = useState<Bird>({ y: GAME_HEIGHT / 2, velocity: 0 });
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [coinsThisGame, setCoinsThisGame] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const pipeSpawnRef = useRef<NodeJS.Timeout | null>(null);

  // Load high score and total coins from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem("flappyHighScore");
    const savedTotalCoins = localStorage.getItem("snakeTotalCoins");
    if (savedHighScore) setHighScore(parseInt(savedHighScore));
    if (savedTotalCoins) setTotalCoins(parseInt(savedTotalCoins));
  }, []);

  // Trigger confetti celebration
  const celebrateCoins = (coins: number) => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval: NodeJS.Timeout = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ["#FFD700", "#FFA500", "#FF6600", "#FFE4B5"],
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ["#FFD700", "#FFA500", "#FF6600", "#FFE4B5"],
      });
    }, 250);
  };

  const jump = useCallback(() => {
    if (isGameOver) return;
    if (!isStarted) {
      setIsStarted(true);
    }
    setBird((prev) => ({ ...prev, velocity: JUMP_STRENGTH }));
  }, [isGameOver, isStarted]);

  const resetGame = () => {
    setBird({ y: GAME_HEIGHT / 2, velocity: 0 });
    setPipes([]);
    setIsGameOver(false);
    setIsStarted(false);
    setCoinsThisGame(0);
  };

  const endGame = useCallback(() => {
    setIsGameOver(true);
    
    // Update total coins and save
    const newTotal = totalCoins + coinsThisGame;
    setTotalCoins(newTotal);
    localStorage.setItem("snakeTotalCoins", newTotal.toString());
    
    // Update high score if needed
    if (coinsThisGame > highScore) {
      setHighScore(coinsThisGame);
      localStorage.setItem("flappyHighScore", coinsThisGame.toString());
    }
    
    // Celebrate if coins were earned
    if (coinsThisGame > 0) {
      setTimeout(() => celebrateCoins(coinsThisGame), 100);
    }

    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    if (pipeSpawnRef.current) clearInterval(pipeSpawnRef.current);
  }, [coinsThisGame, totalCoins, highScore]);

  // Game loop
  useEffect(() => {
    if (!isStarted || isGameOver) return;

    gameLoopRef.current = setInterval(() => {
      // Update bird position
      setBird((prev) => {
        const newVelocity = prev.velocity + GRAVITY;
        const newY = prev.y + newVelocity;

        // Check ground and ceiling collision
        if (newY <= 0 || newY >= GAME_HEIGHT - BIRD_SIZE) {
          endGame();
          return prev;
        }

        return { y: newY, velocity: newVelocity };
      });

      // Update pipes
      setPipes((prevPipes) => {
        const updatedPipes = prevPipes
          .map((pipe) => {
            const newPipe = { ...pipe, x: pipe.x - PIPE_SPEED };

            // Award coins when passing a pipe
            if (!pipe.passed && newPipe.x + PIPE_WIDTH < GAME_WIDTH / 2 - BIRD_SIZE / 2) {
              setCoinsThisGame((prev) => prev + COINS_PER_PIPE);
              return { ...newPipe, passed: true };
            }

            return newPipe;
          })
          .filter((pipe) => pipe.x > -PIPE_WIDTH);

        // Check collision with pipes
        updatedPipes.forEach((pipe) => {
          const birdLeft = GAME_WIDTH / 2 - BIRD_SIZE / 2;
          const birdRight = birdLeft + BIRD_SIZE;
          const birdTop = bird.y;
          const birdBottom = bird.y + BIRD_SIZE;

          const pipeLeft = pipe.x;
          const pipeRight = pipe.x + PIPE_WIDTH;

          if (birdRight > pipeLeft && birdLeft < pipeRight) {
            if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
              endGame();
            }
          }
        });

        return updatedPipes;
      });
    }, 1000 / 60); // 60 FPS

    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isStarted, isGameOver, bird.y, endGame]);

  // Spawn pipes
  useEffect(() => {
    if (!isStarted || isGameOver) return;

    pipeSpawnRef.current = setInterval(() => {
      const minHeight = 50;
      const maxHeight = GAME_HEIGHT - PIPE_GAP - 50;
      const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;

      setPipes((prev) => [
        ...prev,
        {
          x: GAME_WIDTH,
          topHeight,
          passed: false,
        },
      ]);
    }, 2000);

    return () => {
      if (pipeSpawnRef.current) clearInterval(pipeSpawnRef.current);
    };
  }, [isStarted, isGameOver]);

  // Keyboard and click controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [jump]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#000000] to-[#0D0D0D] flex flex-col items-center justify-start p-3 sm:justify-center sm:p-4">
      {/* Game Title */}
      <div className="mb-3 sm:mb-6 text-center">
        <h1 className="text-3xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FF6600] to-[#FFA500]">
          Flappy Garry
        </h1>
        <p className="text-gray-400 text-xs sm:text-base mt-1">
          Help Garry navigate through YC! 🚀
        </p>
      </div>

      <div className="mb-3 sm:mb-4 flex flex-row items-center gap-2 sm:gap-4 w-full max-w-md justify-between px-2">
        <Link
          href="/"
          className="px-3 py-1.5 sm:px-6 sm:py-2 bg-[#0D0D0D] hover:bg-[#222222] text-gray-200 rounded-lg sm:rounded-xl text-sm sm:text-base transition-colors backdrop-blur-sm border border-[#222222]"
        >
          ← Home
        </Link>
        <div className="flex gap-2 sm:gap-4 text-gray-200 text-base sm:text-lg font-bold">
          <div className="px-2 py-1 sm:px-4 sm:py-2 bg-[#0D0D0D] rounded-lg sm:rounded-xl backdrop-blur-sm border border-[#222222] flex items-center gap-1 sm:gap-2">
            <span className="text-amber-400 text-sm sm:text-base">🪙</span>
            <span className="text-sm sm:text-base">{coinsThisGame}</span>
          </div>
          <div className="px-2 py-1 sm:px-4 sm:py-2 bg-[#0D0D0D] rounded-lg sm:rounded-xl backdrop-blur-sm border border-[#222222] flex items-center gap-1 sm:gap-2">
            <span className="text-xs text-gray-500">Best:</span>
            <span className="text-amber-400 text-sm sm:text-base">{highScore}</span>
          </div>
        </div>
      </div>

      {/* Game Canvas */}
      <div
        className="relative bg-gradient-to-b from-sky-400 to-sky-300 rounded-2xl shadow-2xl overflow-hidden border-4 border-[#FF6600] cursor-pointer"
        style={{
          width: GAME_WIDTH,
          height: GAME_HEIGHT,
          maxWidth: "95vw",
          maxHeight: "70vh",
        }}
        onClick={jump}
      >
        {/* Ground */}
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-[#8B4513]" />

        {/* Pipes */}
        {pipes.map((pipe, index) => (
          <div key={index}>
            {/* Top Pipe */}
            <div
              className="absolute bg-gradient-to-b from-[#FF6600] to-[#FF8833] border-4 border-[#CC5200]"
              style={{
                left: pipe.x,
                top: 0,
                width: PIPE_WIDTH,
                height: pipe.topHeight,
              }}
            />
            {/* Bottom Pipe */}
            <div
              className="absolute bg-gradient-to-b from-[#FF6600] to-[#FF8833] border-4 border-[#CC5200]"
              style={{
                left: pipe.x,
                top: pipe.topHeight + PIPE_GAP,
                width: PIPE_WIDTH,
                height: GAME_HEIGHT - pipe.topHeight - PIPE_GAP,
              }}
            />
          </div>
        ))}

        {/* Bird (Garry) */}
        <div
          className="absolute transition-transform"
          style={{
            left: GAME_WIDTH / 2 - BIRD_SIZE / 2,
            top: bird.y,
            width: BIRD_SIZE,
            height: BIRD_SIZE,
            transform: `rotate(${Math.min(Math.max(bird.velocity * 3, -30), 60)}deg)`,
          }}
        >
          <Image
            src="/game/garry.png"
            alt="Garry"
            width={BIRD_SIZE}
            height={BIRD_SIZE}
            className="rounded-full"
            style={{
              boxShadow: "0 0 20px rgba(255, 102, 0, 0.9)",
            }}
          />
        </div>

        {/* Start Screen */}
        {!isStarted && !isGameOver && (
          <div className="absolute inset-0 bg-[#000000]/60 flex flex-col items-center justify-center backdrop-blur-sm">
            <div className="text-6xl mb-4 animate-bounce">👆</div>
            <p className="text-2xl font-bold text-white mb-2">Tap or Press Space</p>
            <p className="text-lg text-gray-300">to start flying!</p>
          </div>
        )}

        {/* Game Over Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 bg-[#000000]/95 flex flex-col items-center justify-center gap-4 backdrop-blur-sm">
            <h2 className="text-4xl font-bold text-white">Game Over!</h2>
            <div className="flex items-center gap-2 text-2xl">
              <span className="text-amber-400">🪙</span>
              <span className="text-gray-200">{coinsThisGame} coins earned</span>
            </div>
            {coinsThisGame === highScore && coinsThisGame > 0 && (
              <p className="text-xl text-[#FF6600]">🎉 New Best Score!</p>
            )}
            <div className="text-gray-500 text-sm mt-2">
              Total Coins: {totalCoins}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                resetGame();
              }}
              className="mt-2 px-8 py-3 bg-[#FF6600] hover:bg-[#FF8833] text-white font-bold rounded-xl transition-colors shadow-lg shadow-[#FF6600]/50"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 sm:mt-6 text-gray-500 text-center text-xs sm:text-sm pb-20 sm:pb-0 space-y-1">
        <p className="hidden sm:block">Press SPACE or click to flap</p>
        <p className="sm:hidden">Tap anywhere to flap</p>
        <p className="text-amber-400/80">🪙 Earn {COINS_PER_PIPE} coins per pipe passed</p>
      </div>
    </div>
  );
}

