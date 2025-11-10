"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import confetti from "canvas-confetti";

// Game: sam.io - A meme game based on Sam Altman and Elon Musk's Twitter banters
const GRID_SIZE = 10;
const CELL_SIZE = 40;
const INITIAL_SNAKE = [{ x: 5, y: 5 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const GAME_SPEED = 300;
const COINS_PER_FOOD = 5;

type Position = { x: number; y: number };
type Direction = { x: number; y: number };

export default function GamePage() {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Position>({ x: 7, y: 7 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [coinsThisGame, setCoinsThisGame] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const directionRef = useRef(direction);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Load high score and total coins from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem("snakeHighScore");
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
        colors: ["#FFD700", "#FFA500", "#FF6347", "#FFE4B5"],
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ["#FFD700", "#FFA500", "#FF6347", "#FFE4B5"],
      });
    }, 250);
  };

  // Generate random food position
  const generateFood = useCallback(() => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, [snake]);

  // Reset game
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood());
    setIsGameOver(false);
    setCoinsThisGame(0);
    setIsPaused(false);
  };

  // Handle direction change
  const changeDirection = useCallback((newDirection: Direction) => {
    const currentDir = directionRef.current;
    // Prevent reversing into itself
    if (
      (newDirection.x === -currentDir.x && newDirection.x !== 0) ||
      (newDirection.y === -currentDir.y && newDirection.y !== 0)
    ) {
      return;
    }
    directionRef.current = newDirection;
    setDirection(newDirection);
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (isGameOver) return;

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          changeDirection({ x: 0, y: -1 });
          break;
        case "ArrowDown":
          e.preventDefault();
          changeDirection({ x: 0, y: 1 });
          break;
        case "ArrowLeft":
          e.preventDefault();
          changeDirection({ x: -1, y: 0 });
          break;
        case "ArrowRight":
          e.preventDefault();
          changeDirection({ x: 1, y: 0 });
          break;
        case " ":
          e.preventDefault();
          setIsPaused((prev) => !prev);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isGameOver, changeDirection]);

  // Touch controls
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const minSwipeDistance = 30;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (Math.abs(deltaX) > minSwipeDistance) {
        changeDirection(deltaX > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
      }
    } else {
      // Vertical swipe
      if (Math.abs(deltaY) > minSwipeDistance) {
        changeDirection(deltaY > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
      }
    }

    touchStartRef.current = null;
  };

  // Game loop
  useEffect(() => {
    if (isGameOver || isPaused) return;

    const gameLoop = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setIsGameOver(true);
          // Update total coins and save
          const newTotal = totalCoins + coinsThisGame;
          setTotalCoins(newTotal);
          localStorage.setItem("snakeTotalCoins", newTotal.toString());
          
          // Update high score if needed
          if (coinsThisGame > highScore) {
            setHighScore(coinsThisGame);
            localStorage.setItem("snakeHighScore", coinsThisGame.toString());
          }
          
          // Celebrate if coins were earned
          if (coinsThisGame > 0) {
            setTimeout(() => celebrateCoins(coinsThisGame), 100);
          }
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          // Update total coins and save
          const newTotal = totalCoins + coinsThisGame;
          setTotalCoins(newTotal);
          localStorage.setItem("snakeTotalCoins", newTotal.toString());
          
          // Update high score if needed
          if (coinsThisGame > highScore) {
            setHighScore(coinsThisGame);
            localStorage.setItem("snakeHighScore", coinsThisGame.toString());
          }
          
          // Celebrate if coins were earned
          if (coinsThisGame > 0) {
            setTimeout(() => celebrateCoins(coinsThisGame), 100);
          }
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setCoinsThisGame((prev) => prev + COINS_PER_FOOD);
          setFood(generateFood());
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, GAME_SPEED);

    return () => clearInterval(gameLoop);
  }, [isGameOver, isPaused, food, coinsThisGame, totalCoins, highScore, generateFood]);

  return (
    <div className="min-h-screen bg-[#000000] flex flex-col items-center justify-start p-3 sm:justify-center sm:p-4">
      {/* Game Title */}
      <div className="mb-3 sm:mb-6 text-center">
        <h1 className="text-3xl sm:text-5xl font-bold text-white mb-1">
          sam.io
        </h1>
        <p className="text-gray-400 text-xs sm:text-base">
          Collect all the Elons! 🚀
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

      <div
        className="relative bg-[#0D0D0D] rounded-2xl shadow-2xl overflow-hidden border-2 border-[#222222]"
        style={{
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Grid */}
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: GRID_SIZE }).map((_, i) => (
            <div key={i} className="flex">
              {Array.from({ length: GRID_SIZE }).map((_, j) => (
                <div
                  key={j}
                  className="border border-[#222222]"
                  style={{ width: CELL_SIZE, height: CELL_SIZE }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Snake - Sam Altman's faces */}
        {snake.map((segment, index) => (
          <div
            key={index}
            className="absolute transition-all"
            style={{
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              width: CELL_SIZE - 4,
              height: CELL_SIZE - 4,
            }}
          >
            {index === 0 ? (
              <Image
                src="/game/sam.png"
                alt="Sam"
                width={CELL_SIZE - 4}
                height={CELL_SIZE - 4}
                className="rounded-full"
                style={{
                  boxShadow: "0 0 20px rgba(129, 74, 200, 0.9)",
                }}
              />
            ) : (
              <div
                className="w-full h-full bg-[#9D5FE0] rounded-md"
              />
            )}
          </div>
        ))}

        {/* Food - Elon's face */}
        <div
          className="absolute animate-pulse"
          style={{
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
            width: CELL_SIZE - 4,
            height: CELL_SIZE - 4,
          }}
        >
          <Image
            src="/game/elon.png"
            alt="Elon"
            width={CELL_SIZE - 4}
            height={CELL_SIZE - 4}
            className="rounded-full"
            style={{
              boxShadow: "0 0 25px rgba(255, 215, 0, 0.8)",
            }}
          />
        </div>

        {/* Game Over Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 bg-[#000000]/95 flex flex-col items-center justify-center gap-4 backdrop-blur-sm">
            <h2 className="text-4xl font-bold text-white">Game Over!</h2>
            <div className="flex items-center gap-2 text-2xl">
              <span className="text-amber-400">🪙</span>
              <span className="text-gray-200">{coinsThisGame} coins earned</span>
            </div>
            {coinsThisGame === highScore && coinsThisGame > 0 && (
              <p className="text-xl text-[#814AC8]">🎉 New Best Score!</p>
            )}
            <div className="text-gray-500 text-sm mt-2">
              Total Coins: {totalCoins}
            </div>
            <button
              onClick={resetGame}
              className="mt-2 px-8 py-3 bg-[#814AC8] hover:bg-[#9D5FE0] text-white font-bold rounded-xl transition-colors shadow-lg shadow-[#814AC8]/50"
            >
              Play Again
            </button>
          </div>
        )}

        {/* Pause Overlay */}
        {isPaused && !isGameOver && (
          <div className="absolute inset-0 bg-[#000000]/80 flex items-center justify-center backdrop-blur-sm">
            <p className="text-3xl font-bold text-white">PAUSED</p>
          </div>
        )}
      </div>

      {/* Mobile Controls */}
      <div className="mt-3 sm:mt-6 grid grid-cols-3 gap-1.5 sm:hidden">
        <div />
        <button
          onClick={() => changeDirection({ x: 0, y: -1 })}
          className="w-14 h-14 bg-[#0D0D0D] hover:bg-[#222222] active:bg-[#814AC8] text-gray-200 rounded-lg flex items-center justify-center text-2xl backdrop-blur-sm transition-colors border border-[#222222]"
        >
          ↑
        </button>
        <div />
        <button
          onClick={() => changeDirection({ x: -1, y: 0 })}
          className="w-14 h-14 bg-[#0D0D0D] hover:bg-[#222222] active:bg-[#814AC8] text-gray-200 rounded-lg flex items-center justify-center text-2xl backdrop-blur-sm transition-colors border border-[#222222]"
        >
          ←
        </button>
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="w-14 h-14 bg-[#0D0D0D] hover:bg-[#222222] active:bg-[#814AC8] text-gray-200 rounded-lg flex items-center justify-center text-xl backdrop-blur-sm transition-colors border border-[#222222]"
        >
          {isPaused ? "▶" : "⏸"}
        </button>
        <button
          onClick={() => changeDirection({ x: 1, y: 0 })}
          className="w-14 h-14 bg-[#0D0D0D] hover:bg-[#222222] active:bg-[#814AC8] text-gray-200 rounded-lg flex items-center justify-center text-2xl backdrop-blur-sm transition-colors border border-[#222222]"
        >
          →
        </button>
        <div />
        <button
          onClick={() => changeDirection({ x: 0, y: 1 })}
          className="w-14 h-14 bg-[#0D0D0D] hover:bg-[#222222] active:bg-[#814AC8] text-gray-200 rounded-lg flex items-center justify-center text-2xl backdrop-blur-sm transition-colors border border-[#222222]"
        >
          ↓
        </button>
        <div />
      </div>

      <div className="mt-2 sm:mt-6 text-gray-500 text-center text-xs sm:text-sm pb-20 sm:pb-0">
        <p className="hidden sm:block">Use arrow keys to control • Space to pause</p>
        <p className="sm:hidden">Swipe or use buttons to control</p>
      </div>
    </div>
  );
}
