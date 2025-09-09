import React, { useState, useEffect, useCallback, useRef } from 'react';

const RedBallGame = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const gameLoopRef = useRef(null);
  const keysRef = useRef({});
  
  // Game state
  const [gameState, setGameState] = useState('menu');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [highScore, setHighScore] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 500 });
  const [isMobile, setIsMobile] = useState(false);
  
  // Player state
  const playerRef = useRef({
    x: 50,
    y: 300,
    width: 25,
    height: 25,
    velocityX: 0,
    velocityY: 0,
    onGround: false,
    speed: 3,
    jumpPower: 12
  });
  
  // Camera
  const cameraRef = useRef({ x: 0, y: 0 });
  
  // Game objects
  const gameObjectsRef = useRef({
    platforms: [],
    coins: [],
    enemies: [],
    spikes: [],
    finish: null
  });

  // Responsive canvas sizing
  useEffect(() => {
    const updateCanvasSize = () => {
      if (containerRef.current) {
        const maxWidth = Math.min(window.innerWidth - 40, 800);
        const maxHeight = Math.min(window.innerHeight - 200, 500);
        
        const aspectRatio = 800 / 500;
        let width = maxWidth;
        let height = width / aspectRatio;
        
        if (height > maxHeight) {
          height = maxHeight;
          width = height * aspectRatio;
        }
        
        setCanvasSize({ width, height });
        setIsMobile(window.innerWidth < 768);
      }
    };
    
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  // Level definitions
  const levels = {
    1: {
      name: "Green Hills",
      platforms: [
        { x: 0, y: 450, width: 200, height: 50 },
        { x: 250, y: 400, width: 150, height: 20 },
        { x: 450, y: 350, width: 100, height: 20 },
        { x: 600, y: 300, width: 150, height: 20 },
        { x: 800, y: 250, width: 100, height: 20 },
        { x: 950, y: 200, width: 200, height: 20 },
        { x: 1200, y: 450, width: 200, height: 50 }
      ],
      coins: [
        { x: 275, y: 360, collected: false },
        { x: 475, y: 310, collected: false },
        { x: 625, y: 260, collected: false },
        { x: 825, y: 210, collected: false },
        { x: 1050, y: 160, collected: false }
      ],
      enemies: [
        { x: 260, y: 380, width: 20, height: 20, direction: 1, speed: 1, startX: 250, endX: 380 },
        { x: 810, y: 230, width: 20, height: 20, direction: 1, speed: 1.5, startX: 800, endX: 880 }
      ],
      spikes: [
        { x: 400, y: 430, width: 50, height: 20 },
        { x: 750, y: 430, width: 100, height: 20 }
      ],
      finish: { x: 1250, y: 400, width: 30, height: 50 }
    },
    2: {
      name: "Rocky Canyon",
      platforms: [
        { x: 0, y: 450, width: 150, height: 50 },
        { x: 200, y: 400, width: 100, height: 20 },
        { x: 350, y: 350, width: 80, height: 20 },
        { x: 480, y: 300, width: 120, height: 20 },
        { x: 650, y: 250, width: 80, height: 20 },
        { x: 780, y: 200, width: 100, height: 20 },
        { x: 930, y: 300, width: 150, height: 20 },
        { x: 1130, y: 350, width: 100, height: 20 },
        { x: 1280, y: 450, width: 200, height: 50 }
      ],
      coins: [
        { x: 225, y: 360, collected: false },
        { x: 375, y: 310, collected: false },
        { x: 520, y: 260, collected: false },
        { x: 675, y: 210, collected: false },
        { x: 820, y: 160, collected: false },
        { x: 1000, y: 260, collected: false },
        { x: 1170, y: 310, collected: false }
      ],
      enemies: [
        { x: 210, y: 380, width: 20, height: 20, direction: 1, speed: 1.2, startX: 200, endX: 280 },
        { x: 490, y: 280, width: 20, height: 20, direction: 1, speed: 1, startX: 480, endX: 580 },
        { x: 940, y: 280, width: 20, height: 20, direction: 1, speed: 1.5, startX: 930, endX: 1060 }
      ],
      spikes: [
        { x: 300, y: 430, width: 50, height: 20 },
        { x: 600, y: 430, width: 80, height: 20 },
        { x: 880, y: 430, width: 50, height: 20 },
        { x: 1080, y: 430, width: 50, height: 20 }
      ],
      finish: { x: 1350, y: 400, width: 30, height: 50 }
    },
    3: {
      name: "Sky Temple",
      platforms: [
        { x: 0, y: 450, width: 120, height: 50 },
        { x: 180, y: 380, width: 80, height: 20 },
        { x: 320, y: 320, width: 60, height: 20 },
        { x: 440, y: 260, width: 80, height: 20 },
        { x: 580, y: 200, width: 60, height: 20 },
        { x: 700, y: 140, width: 100, height: 20 },
        { x: 860, y: 180, width: 80, height: 20 },
        { x: 1000, y: 240, width: 120, height: 20 },
        { x: 1180, y: 300, width: 80, height: 20 },
        { x: 1320, y: 360, width: 100, height: 20 },
        { x: 1480, y: 450, width: 150, height: 50 }
      ],
      coins: [
        { x: 205, y: 340, collected: false },
        { x: 345, y: 280, collected: false },
        { x: 470, y: 220, collected: false },
        { x: 605, y: 160, collected: false },
        { x: 730, y: 100, collected: false },
        { x: 890, y: 140, collected: false },
        { x: 1040, y: 200, collected: false },
        { x: 1210, y: 260, collected: false },
        { x: 1360, y: 320, collected: false }
      ],
      enemies: [
        { x: 190, y: 360, width: 20, height: 20, direction: 1, speed: 1, startX: 180, endX: 240 },
        { x: 450, y: 240, width: 20, height: 20, direction: 1, speed: 1.3, startX: 440, endX: 500 },
        { x: 710, y: 120, width: 20, height: 20, direction: 1, speed: 0.8, startX: 700, endX: 780 },
        { x: 1010, y: 220, width: 20, height: 20, direction: 1, speed: 1.5, startX: 1000, endX: 1100 }
      ],
      spikes: [
        { x: 260, y: 430, width: 60, height: 20 },
        { x: 520, y: 430, width: 60, height: 20 },
        { x: 800, y: 430, width: 60, height: 20 },
        { x: 1120, y: 430, width: 60, height: 20 },
        { x: 1260, y: 430, width: 60, height: 20 }
      ],
      finish: { x: 1520, y: 400, width: 30, height: 50 }
    }
  };

  // Initialize level
  const initLevel = useCallback((levelNum) => {
    const level = levels[levelNum];
    if (!level) return;
    
    playerRef.current = {
      x: 50,
      y: 300,
      width: 25,
      height: 25,
      velocityX: 0,
      velocityY: 0,
      onGround: false,
      speed: 3,
      jumpPower: 12
    };
    
    cameraRef.current = { x: 0, y: 0 };
    
    gameObjectsRef.current = {
      platforms: [...level.platforms],
      coins: level.coins.map(coin => ({ ...coin, collected: false })),
      enemies: level.enemies.map(enemy => ({ ...enemy })),
      spikes: [...level.spikes],
      finish: { ...level.finish }
    };
  }, []);

  // Keyboard handling
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysRef.current[e.key] = true;
      e.preventDefault();
    };
    
    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false;
      e.preventDefault();
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Collision detection
  const checkCollision = (rect1, rect2) => {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  };

  // Game physics and logic
  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;
    
    const player = playerRef.current;
    const camera = cameraRef.current;
    const objects = gameObjectsRef.current;
    
    // Player input
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) {
      player.velocityX = -player.speed;
    } else if (keysRef.current['ArrowRight'] || keysRef.current['d']) {
      player.velocityX = player.speed;
    } else {
      player.velocityX *= 0.8;
    }
    
    if ((keysRef.current['ArrowUp'] || keysRef.current['w'] || keysRef.current[' ']) && player.onGround) {
      player.velocityY = -player.jumpPower;
      player.onGround = false;
    }
    
    // Gravity
    player.velocityY += 0.5;
    
    // Update player position
    player.x += player.velocityX;
    player.y += player.velocityY;
    
    // Platform collision
    player.onGround = false;
    objects.platforms.forEach(platform => {
      if (checkCollision(player, platform)) {
        if (player.velocityY > 0 && player.y < platform.y) {
          player.y = platform.y - player.height;
          player.velocityY = 0;
          player.onGround = true;
        } else if (player.velocityY < 0 && player.y > platform.y) {
          player.y = platform.y + platform.height;
          player.velocityY = 0;
        } else if (player.velocityX > 0 && player.x < platform.x) {
          player.x = platform.x - player.width;
          player.velocityX = 0;
        } else if (player.velocityX < 0 && player.x > platform.x) {
          player.x = platform.x + platform.width;
          player.velocityX = 0;
        }
      }
    });
    
    // Coin collection
    objects.coins.forEach(coin => {
      if (!coin.collected && checkCollision(player, { x: coin.x, y: coin.y, width: 20, height: 20 })) {
        coin.collected = true;
        setScore(prev => prev + 100);
      }
    });
    
    // Enemy movement and collision
    objects.enemies.forEach(enemy => {
      enemy.x += enemy.direction * enemy.speed;
      if (enemy.x >= enemy.endX || enemy.x <= enemy.startX) {
        enemy.direction *= -1;
      }
      
      if (checkCollision(player, enemy)) {
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameState('gameOver');
            setHighScore(prevHigh => Math.max(prevHigh, score));
          } else {
            player.x = 50;
            player.y = 300;
            player.velocityX = 0;
            player.velocityY = 0;
            camera.x = 0;
          }
          return newLives;
        });
      }
    });
    
    // Spike collision
    objects.spikes.forEach(spike => {
      if (checkCollision(player, spike)) {
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameState('gameOver');
            setHighScore(prevHigh => Math.max(prevHigh, score));
          } else {
            player.x = 50;
            player.y = 300;
            player.velocityX = 0;
            player.velocityY = 0;
            camera.x = 0;
          }
          return newLives;
        });
      }
    });
    
    // Finish line
    if (checkCollision(player, objects.finish)) {
      if (currentLevel < Object.keys(levels).length) {
        setCurrentLevel(prev => prev + 1);
        setGameState('levelComplete');
      } else {
        setGameState('gameOver');
        setHighScore(prevHigh => Math.max(prevHigh, score));
      }
    }
    
    // Death by falling
    if (player.y > 600) {
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameState('gameOver');
          setHighScore(prevHigh => Math.max(prevHigh, score));
        } else {
          player.x = 50;
          player.y = 300;
          player.velocityX = 0;
          player.velocityY = 0;
          camera.x = 0;
        }
        return newLives;
      });
    }
    
    // Update camera
    camera.x = Math.max(0, player.x - canvasSize.width / 2);
  }, [gameState, currentLevel, canvasSize.width, score]);

  // Render game
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const camera = cameraRef.current;
    const scaleX = canvasSize.width / 800;
    const scaleY = canvasSize.height / 500;
    
    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (gameState === 'playing' || gameState === 'levelComplete') {
      gradient.addColorStop(0, '#87CEEB');
      gradient.addColorStop(1, '#98FB98');
    } else {
      gradient.addColorStop(0, '#2C3E50');
      gradient.addColorStop(1, '#3498DB');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (gameState === 'menu') {
      // Animated title
      ctx.fillStyle = '#FFD700';
      ctx.shadowColor = '#FF6B6B';
      ctx.shadowBlur = 20;
      ctx.font = Math.floor(48 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('🔴 RED BALL', canvas.width / 2, canvas.height / 2 - 120 * scaleY);
      
      ctx.fillStyle = '#FF6B6B';
      ctx.font = Math.floor(32 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.fillText('ADVENTURE', canvas.width / 2, canvas.height / 2 - 80 * scaleY);
      
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = Math.floor(20 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.fillText('🚀 Press SPACE to Start 🚀', canvas.width / 2, canvas.height / 2 - 20 * scaleY);
      
      ctx.fillStyle = '#E0E0E0';
      ctx.font = Math.floor(16 * Math.min(scaleX, scaleY)) + 'px Arial';
      if (isMobile) {
        ctx.fillText('📱 Tap controls to move and jump', canvas.width / 2, canvas.height / 2 + 20 * scaleY);
      } else {
        ctx.fillText('⌨️ Arrow Keys or WASD to move, SPACE to jump', canvas.width / 2, canvas.height / 2 + 20 * scaleY);
      }
      
      // High score display
      if (highScore > 0) {
        ctx.fillStyle = '#FFD700';
        ctx.font = Math.floor(18 * Math.min(scaleX, scaleY)) + 'px Arial';
        ctx.fillText('🏆 High Score: ' + highScore, canvas.width / 2, canvas.height / 2 + 60 * scaleY);
      }
      
      return;
    }
    
    if (gameState === 'gameOver') {
      ctx.fillStyle = lives <= 0 ? '#FF4757' : '#2ED573';
      ctx.shadowColor = lives <= 0 ? '#FF3838' : '#20BF6B';
      ctx.shadowBlur = 30;
      ctx.font = Math.floor(42 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(lives <= 0 ? '💀 GAME OVER' : '🎉 YOU WIN!', canvas.width / 2, canvas.height / 2 - 60 * scaleY);
      
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = Math.floor(24 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.fillText('Final Score: ' + score, canvas.width / 2, canvas.height / 2 - 10 * scaleY);
      
      if (score > highScore) {
        ctx.fillStyle = '#FFD700';
        ctx.fillText('🎯 NEW HIGH SCORE! 🎯', canvas.width / 2, canvas.height / 2 + 20 * scaleY);
      }
      
      ctx.fillStyle = '#E0E0E0';
      ctx.font = Math.floor(18 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.fillText(isMobile ? '📱 Tap to Restart' : '🔄 Press R to Restart', canvas.width / 2, canvas.height / 2 + 60 * scaleY);
      return;
    }
    
    if (gameState === 'levelComplete') {
      ctx.fillStyle = '#2ED573';
      ctx.shadowColor = '#20BF6B';
      ctx.shadowBlur = 20;
      ctx.font = Math.floor(36 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('🎉 LEVEL COMPLETE!', canvas.width / 2, canvas.height / 2 - 60 * scaleY);
      
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = Math.floor(20 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.fillText('Next: ' + (levels[currentLevel] ? levels[currentLevel].name : 'Final Level'), canvas.width / 2, canvas.height / 2 - 20 * scaleY);
      
      ctx.fillStyle = '#E0E0E0';
      ctx.font = Math.floor(18 * Math.min(scaleX, scaleY)) + 'px Arial';
      ctx.fillText(isMobile ? '📱 Tap for Next Level' : '⏭️ Press SPACE for Next Level', canvas.width / 2, canvas.height / 2 + 30 * scaleY);
      return;
    }
    
    const player = playerRef.current;
    const objects = gameObjectsRef.current;
    
    // Draw platforms with gradient
    objects.platforms.forEach(platform => {
      const gradient = ctx.createLinearGradient(0, platform.y - camera.y, 0, platform.y - camera.y + platform.height);
      gradient.addColorStop(0, '#8B4513');
      gradient.addColorStop(1, '#654321');
      ctx.fillStyle = gradient;
      ctx.fillRect((platform.x - camera.x) * scaleX, (platform.y - camera.y) * scaleY, platform.width * scaleX, platform.height * scaleY);
      
      // Platform highlight
      ctx.fillStyle = '#A0522D';
      ctx.fillRect((platform.x - camera.x) * scaleX, (platform.y - camera.y) * scaleY, platform.width * scaleX, 3 * scaleY);
    });
    
    // Draw coins with glow
    objects.coins.forEach(coin => {
      if (!coin.collected) {
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 15;
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc((coin.x - camera.x + 10) * scaleX, (coin.y - camera.y + 10) * scaleY, 10 * Math.min(scaleX, scaleY), 0, Math.PI * 2);
        ctx.fill();
        
        // Inner sparkle
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc((coin.x - camera.x + 10) * scaleX, (coin.y - camera.y + 10) * scaleY, 5 * Math.min(scaleX, scaleY), 0, Math.PI * 2);
        ctx.fill();
      }
    });
    
    // Draw enemies with gradient
    ctx.shadowBlur = 0;
    objects.enemies.forEach(enemy => {
      const gradient = ctx.createRadialGradient(
        (enemy.x - camera.x + enemy.width/2) * scaleX, 
        (enemy.y - camera.y + enemy.height/2) * scaleY, 0,
        (enemy.x - camera.x + enemy.width/2) * scaleX, 
        (enemy.y - camera.y + enemy.height/2) * scaleY, 
        enemy.width * Math.min(scaleX, scaleY)
      );
      gradient.addColorStop(0, '#FF4757');
      gradient.addColorStop(1, '#8B0000');
      ctx.fillStyle = gradient;
      ctx.fillRect((enemy.x - camera.x) * scaleX, (enemy.y - camera.y) * scaleY, enemy.width * scaleX, enemy.height * scaleY);
    });
    
    // Draw spikes with metallic effect
    objects.spikes.forEach(spike => {
      const spikeWidth = 10 * scaleX;
      const numSpikes = Math.floor(spike.width * scaleX / spikeWidth);
      for (let i = 0; i < numSpikes; i++) {
        const gradient = ctx.createLinearGradient(0, (spike.y - camera.y) * scaleY, 0, (spike.y - camera.y + spike.height) * scaleY);
        gradient.addColorStop(0, '#C0C0C0');
        gradient.addColorStop(1, '#696969');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo((spike.x + i * 10 - camera.x) * scaleX, (spike.y - camera.y + spike.height) * scaleY);
        ctx.lineTo((spike.x + i * 10 + 5 - camera.x) * scaleX, (spike.y - camera.y) * scaleY);
        ctx.lineTo((spike.x + (i + 1) * 10 - camera.x) * scaleX, (spike.y - camera.y + spike.height) * scaleY);
        ctx.closePath();
        ctx.fill();
      }
    });
    
    // Draw finish line with animation
    const finishGradient = ctx.createLinearGradient(0, (objects.finish.y - camera.y) * scaleY, 0, (objects.finish.y - camera.y + objects.finish.height) * scaleY);
    finishGradient.addColorStop(0, '#2ED573');
    finishGradient.addColorStop(1, '#20BF6B');
    ctx.fillStyle = finishGradient;
    ctx.fillRect((objects.finish.x - camera.x) * scaleX, (objects.finish.y - camera.y) * scaleY, objects.finish.width * scaleX, objects.finish.height * scaleY);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = Math.floor(12 * Math.min(scaleX, scaleY)) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FINISH', (objects.finish.x - camera.x + objects.finish.width / 2) * scaleX, (objects.finish.y - camera.y + objects.finish.height / 2 + 3) * scaleY);
    
    // Draw player with glow
    ctx.shadowColor = '#FF0000';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#FF0000';
    ctx.beginPath();
    ctx.arc((player.x - camera.x + player.width / 2) * scaleX, (player.y - camera.y + player.height / 2) * scaleY, (player.width / 2) * Math.min(scaleX, scaleY), 0, Math.PI * 2);
    ctx.fill();
    
    // Player highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.arc((player.x - camera.x + player.width / 2 - 3) * scaleX, (player.y - camera.y + player.height / 2 - 3) * scaleY, (player.width / 4) * Math.min(scaleX, scaleY), 0, Math.PI * 2);
    ctx.fill();
  }, [gameState, score, lives, currentLevel, canvasSize, isMobile, highScore]);

  // Game loop
  useEffect(() => {
    const gameLoop = () => {
      updateGame();
      render();
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [updateGame, render]);

  // Initialize first level
  useEffect(() => {
    initLevel(1);
  }, [initLevel]);

  // Game controls
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameState === 'menu' && e.key === ' ') {
        setGameState('playing');
        setScore(0);
        setLives(3);
        setCurrentLevel(1);
        initLevel(1);
      } else if (gameState === 'gameOver' && e.key === 'r') {
        setGameState('menu');
        setScore(0);
        setLives(3);
        setCurrentLevel(1);
      } else if (gameState === 'levelComplete' && e.key === ' ') {
        initLevel(currentLevel);
        setGameState('playing');
      }
    };
    
    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [gameState, currentLevel, initLevel]);

  const handleMobileControl = (action) => {
    if (gameState === 'menu' || gameState === 'levelComplete') {
      if (gameState === 'menu') {
        setGameState('playing');
        setScore(0);
        setLives(3);
        setCurrentLevel(1);
        initLevel(1);
      } else {
        initLevel(currentLevel);
        setGameState('playing');
      }
    } else if (gameState === 'gameOver') {
      setGameState('menu');
      setScore(0);
      setLives(3);
      setCurrentLevel(1);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-2 sm:p-4">
      {/* Header */}
      <div className="mb-2 sm:mb-4 text-center">
        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-yellow-400 mb-1 sm:mb-2">
          🔴 Red Ball Adventure
        </h1>
        <p className="text-xs sm:text-base text-blue-200">
          A classic Nokia-style platformer with modern polish!
        </p>
      </div>
      
      {/* Game Stats Panel */}
      <div className="w-full max-w-4xl mb-2 sm:mb-4">
        <div className="bg-black bg-opacity-30 backdrop-blur-sm rounded-lg p-2 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 text-center">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black rounded-lg p-2 sm:p-3">
              <div className="text-xs sm:text-sm font-semibold">Score</div>
              <div className="text-lg sm:text-2xl font-bold">{score.toLocaleString()}</div>
            </div>
            <div className="bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-lg p-2 sm:p-3">
              <div className="text-xs sm:text-sm font-semibold">Lives</div>
              <div className="text-lg sm:text-2xl font-bold">{'❤️'.repeat(lives)}</div>
            </div>
            <div className="bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-lg p-2 sm:p-3">
              <div className="text-xs sm:text-sm font-semibold">Level</div>
              <div className="text-lg sm:text-2xl font-bold">{currentLevel}</div>
            </div>
            <div className="bg-gradient-to-r from-purple-400 to-indigo-500 text-white rounded-lg p-2 sm:p-3">
              <div className="text-xs sm:text-sm font-semibold">High Score</div>
              <div className="text-lg sm:text-2xl font-bold">{highScore.toLocaleString()}</div>
            </div>
          </div>
          
          {/* Current Level Info */}
          {gameState === 'playing' && levels[currentLevel] && (
            <div className="mt-2 sm:mt-3 text-center">
              <div className="inline-block bg-black bg-opacity-40 rounded-full px-3 sm:px-6 py-1 sm:py-2">
                <span className="text-xs sm:text-sm text-blue-300 font-semibold">
                  🏔️ {levels[currentLevel].name}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Game Canvas Container */}
      <div 
        ref={containerRef}
        className="relative bg-gradient-to-b from-blue-400 to-green-400 rounded-xl shadow-2xl overflow-hidden border-4 border-gray-800"
        style={{ 
          width: canvasSize.width + 'px', 
          height: canvasSize.height + 'px',
          maxWidth: '95vw',
          maxHeight: '60vh'
        }}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          className="block w-full h-full"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>
      
      {/* Mobile Controls */}
      {isMobile && gameState === 'playing' && (
        <div className="mt-4 w-full max-w-md">
          <div className="bg-black bg-opacity-30 backdrop-blur-sm rounded-lg p-4">
            <div className="grid grid-cols-3 gap-4">
              <button
                className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-4 px-6 text-xl font-bold active:scale-95 transition-all"
                onTouchStart={(e) => {
                  e.preventDefault();
                  keysRef.current['ArrowLeft'] = true;
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  keysRef.current['ArrowLeft'] = false;
                }}
              >
                ⬅️
              </button>
              <button
                className="bg-green-500 hover:bg-green-600 text-white rounded-lg py-4 px-6 text-xl font-bold active:scale-95 transition-all"
                onTouchStart={(e) => {
                  e.preventDefault();
                  keysRef.current[' '] = true;
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  keysRef.current[' '] = false;
                }}
              >
                🚀
              </button>
              <button
                className="bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-4 px-6 text-xl font-bold active:scale-95 transition-all"
                onTouchStart={(e) => {
                  e.preventDefault();
                  keysRef.current['ArrowRight'] = true;
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  keysRef.current['ArrowRight'] = false;
                }}
              >
                ➡️
              </button>
            </div>
            <div className="text-center mt-3 text-white text-xs">
              Left/Right to move • Center to jump
            </div>
          </div>
        </div>
      )}
      
      {/* Action Button for Menu/Game Over States */}
      {(gameState === 'menu' || gameState === 'gameOver' || gameState === 'levelComplete') && (
        <button
          onClick={handleMobileControl}
          className="mt-4 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-red-500 to-yellow-500 hover:from-red-600 hover:to-yellow-600 text-white font-bold text-sm sm:text-lg rounded-full shadow-lg transform hover:scale-105 transition-all duration-200"
        >
          {gameState === 'menu' && '🚀 Start Game'}
          {gameState === 'gameOver' && '🔄 Play Again'}
          {gameState === 'levelComplete' && '⏭️ Next Level'}
        </button>
      )}
      
      {/* Instructions */}
      <div className="mt-4 text-center max-w-2xl">
        <div className="bg-black bg-opacity-20 backdrop-blur-sm rounded-lg p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm text-blue-100">
            <div>
              <span className="font-semibold text-yellow-300">🎯 Objective:</span> Collect coins, avoid enemies and spikes, reach the finish line!
            </div>
            <div>
              <span className="font-semibold text-green-300">🏆 Features:</span> 3 challenging levels, physics-based gameplay, high score tracking
            </div>
          </div>
          
          {!isMobile && (
            <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-blue-300 border-opacity-30">
              <div className="text-xs text-blue-200">
                <span className="font-semibold">Controls:</span> Arrow Keys or WASD to move • Space Bar to jump • R to restart
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer */}
      <div className="mt-4 text-center">
        <div className="text-xs text-blue-300 opacity-75">
          Built by Samarth Shendre
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return <RedBallGame />;
};

export { App };
export default App;