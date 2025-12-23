import { useEffect, useRef, useState } from "react";

const GameCanvas = ({
  level,
  currentFrequency,
  currentPitch,
  onObstacleCompleted,
  completedObstacles,
  onGameComplete,
  onGameOver
}) => {
  const canvasRef = useRef(null);
  const [playerY, setPlayerY] = useState(400);
  const [playerX, setPlayerX] = useState(50);
  const animationFrameRef = useRef(null);
  const gameStateRef = useRef({
    obstacles: [],
    targetObstacleIndex: 0,
    gameTime: 0
  });

  useEffect(() => {
    if (!level) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Initialize game state
    gameStateRef.current.obstacles = level.obstacles.map((obs, idx) => ({
      ...obs,
      isActive: completedObstacles.includes(idx),
      index: idx
    }));

    // Game loop
    const gameLoop = () => {
      gameStateRef.current.gameTime += 1;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw background gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#E6F4FF');
      gradient.addColorStop(1, '#FFF9E6');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Update player Y based on pitch
      let targetY = 400;
      if (currentFrequency) {
        // Map frequency to Y position (higher frequency = lower Y)
        const minFreq = 200;
        const maxFreq = 800;
        const normalizedFreq = Math.max(0, Math.min(1, (currentFrequency - minFreq) / (maxFreq - minFreq)));
        targetY = height - 100 - (normalizedFreq * (height - 200));
      }

      // Smooth player movement
      const currentY = playerY;
      const newY = currentY + (targetY - currentY) * 0.1;
      setPlayerY(newY);

      // Move player forward slowly
      const currentX = playerX;
      const newX = Math.min(currentX + 0.5, width - 100);
      setPlayerX(newX);

      // Draw obstacles
      gameStateRef.current.obstacles.forEach((obstacle) => {
        const isCompleted = completedObstacles.includes(obstacle.index);
        const isTarget = obstacle.index === gameStateRef.current.targetObstacleIndex;

        if (obstacle.type === 'platform') {
          // Draw platform
          ctx.fillStyle = isCompleted ? '#00CC66' : isTarget ? '#FFB020' : '#2E9AFF';
          ctx.strokeStyle = '#1E1B4B';
          ctx.lineWidth = 3;
          
          ctx.beginPath();
          ctx.roundRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height, 10);
          ctx.fill();
          ctx.stroke();

          // Draw note label
          ctx.fillStyle = '#1E1B4B';
          ctx.font = 'bold 14px Fredoka';
          ctx.textAlign = 'center';
          ctx.fillText(obstacle.required_note, obstacle.x + obstacle.width / 2, obstacle.y - 5);
        } else if (obstacle.type === 'gate') {
          // Draw gate
          const gateOpen = isCompleted;
          
          ctx.fillStyle = gateOpen ? 'rgba(0, 204, 102, 0.3)' : isTarget ? 'rgba(255, 176, 32, 0.7)' : 'rgba(255, 82, 82, 0.7)';
          ctx.strokeStyle = '#1E1B4B';
          ctx.lineWidth = 3;
          
          if (!gateOpen) {
            // Draw closed gate bars
            for (let i = 0; i < 3; i++) {
              const barX = obstacle.x + (i * obstacle.width / 3);
              ctx.beginPath();
              ctx.roundRect(barX, obstacle.y, obstacle.width / 4, obstacle.height, 5);
              ctx.fill();
              ctx.stroke();
            }
          }

          // Draw note label
          ctx.fillStyle = '#1E1B4B';
          ctx.font = 'bold 16px Fredoka';
          ctx.textAlign = 'center';
          ctx.fillText(obstacle.required_note, obstacle.x + obstacle.width / 2, obstacle.y - 10);
        }
      });

      // Draw player character
      ctx.fillStyle = '#FF4785';
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 3;
      
      // Body (circle)
      ctx.beginPath();
      ctx.arc(newX, newY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#1E1B4B';
      ctx.beginPath();
      ctx.arc(newX - 7, newY - 5, 3, 0, Math.PI * 2);
      ctx.arc(newX + 7, newY - 5, 3, 0, Math.PI * 2);
      ctx.fill();

      // Singing mouth (if pitch detected)
      if (currentPitch) {
        ctx.beginPath();
        ctx.arc(newX, newY + 5, 8, 0, Math.PI);
        ctx.stroke();
      }

      // Check collision with target obstacle
      const targetObstacle = gameStateRef.current.obstacles[gameStateRef.current.targetObstacleIndex];
      if (targetObstacle) {
        const isNearObstacle = 
          newX + 20 >= targetObstacle.x && 
          newX - 20 <= targetObstacle.x + targetObstacle.width;

        const isCorrectPitch = currentFrequency && 
          Math.abs(currentFrequency - targetObstacle.required_frequency) < 20;

        if (isNearObstacle && isCorrectPitch) {
          // Completed obstacle
          if (!completedObstacles.includes(targetObstacle.index)) {
            onObstacleCompleted(targetObstacle.index, 50);
            gameStateRef.current.targetObstacleIndex += 1;

            // Check if all obstacles completed
            if (gameStateRef.current.targetObstacleIndex >= gameStateRef.current.obstacles.length) {
              onGameComplete();
            }
          }
        } else if (isNearObstacle && currentPitch && !isCorrectPitch) {
          // Wrong pitch - show visual feedback
          ctx.strokeStyle = '#FF5252';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(newX, newY, 25, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw progress indicator
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(10, 10, 200, 30, 15);
      ctx.fill();
      ctx.stroke();

      const progress = (gameStateRef.current.targetObstacleIndex / gameStateRef.current.obstacles.length) * 190;
      ctx.fillStyle = '#2E9AFF';
      ctx.beginPath();
      ctx.roundRect(15, 15, progress, 20, 10);
      ctx.fill();

      ctx.fillStyle = '#1E1B4B';
      ctx.font = 'bold 12px Fredoka';
      ctx.textAlign = 'center';
      ctx.fillText(
        `${gameStateRef.current.targetObstacleIndex}/${gameStateRef.current.obstacles.length}`,
        110,
        28
      );

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoop();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, currentFrequency, currentPitch, playerY, playerX, completedObstacles]);

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        data-testid="game-canvas"
        className="w-full bg-white rounded-3xl border-4 border-[#1E1B4B] shadow-2xl game-canvas"
      />
    </div>
  );
};

export default GameCanvas;