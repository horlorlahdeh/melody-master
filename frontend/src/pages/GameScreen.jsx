import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Music, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import PitchDetector from "@/components/PitchDetector";
import GameCanvas from "@/components/GameCanvas";
import MusicalStaff from "@/components/MusicalStaff";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GameScreen = () => {
  const { levelNumber } = useParams();
  const navigate = useNavigate();
  const [level, setLevel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [micPermission, setMicPermission] = useState(false);
  const [currentPitch, setCurrentPitch] = useState(null);
  const [currentFrequency, setCurrentFrequency] = useState(null);
  const [score, setScore] = useState(0);
  const [completedObstacles, setCompletedObstacles] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const [levelComplete, setLevelComplete] = useState(false);
  const [userId] = useState(`player_${Math.random().toString(36).substring(7)}`);

  useEffect(() => {
    fetchLevel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelNumber]);

  const fetchLevel = async () => {
    try {
      const response = await axios.get(`${API}/levels/${levelNumber}`);
      setLevel(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching level:", error);
      toast.error("Failed to load level");
      navigate("/");
    }
  };

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicPermission(true);
      toast.success("Microphone connected!");
      return stream;
    } catch (error) {
      console.error("Microphone permission denied:", error);
      toast.error("Microphone access is required to play. Please enable it in your browser settings.");
      return null;
    }
  };

  const handleStartGame = async () => {
    const stream = await requestMicrophonePermission();
    if (stream) {
      setGameStarted(true);
    }
  };

  const handlePitchDetected = (pitch, frequency) => {
    setCurrentPitch(pitch);
    setCurrentFrequency(frequency);
  };

  const handleObstacleCompleted = (obstacleIndex, points) => {
    if (!completedObstacles.includes(obstacleIndex)) {
      setCompletedObstacles([...completedObstacles, obstacleIndex]);
      setScore(prevScore => prevScore + points);
      toast.success(`+${points} points!`, { duration: 1000 });
    }
  };

  const handleGameComplete = async () => {
    setLevelComplete(true);
    
    // Save progress
    try {
      await axios.post(`${API}/progress`, {
        user_id: userId,
        level_number: parseInt(levelNumber),
        score: score,
        completed: score >= level.passing_score
      });
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  };

  const handleGameOver = () => {
    setGameOver(true);
  };

  const restartLevel = () => {
    setScore(0);
    setCompletedObstacles([]);
    setGameOver(false);
    setLevelComplete(false);
    setGameStarted(true);
  };

  const nextLevel = () => {
    const next = parseInt(levelNumber) + 1;
    navigate(`/game/${next}`);
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9E6] flex items-center justify-center">
        <div className="text-center">
          <Music className="w-16 h-16 text-[#2E9AFF] animate-bounce mx-auto mb-4" />
          <p className="text-xl font-bold text-[#1E1B4B]">Loading level...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9E6] py-8 px-4" data-testid="game-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={() => navigate("/")}
            data-testid="back-to-home-btn"
            className="bg-white text-[#1E1B4B] font-bold py-2 px-6 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>

          <div className="text-center flex-1 px-4">
            <h2 className="text-3xl font-bold text-[#1E1B4B]" data-testid="level-title">
              Level {level.level_number} - {level.difficulty}
            </h2>
            <p className="text-[#475569]">{level.description}</p>
          </div>

          <div className="bg-white px-6 py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-sm text-[#475569]">Score</p>
            <p className="text-2xl font-bold text-[#2E9AFF]" data-testid="score-display">{score}</p>
          </div>
        </div>

        {/* Musical Staff */}
        <div className="mb-6">
          <MusicalStaff 
            targetNotes={level.target_notes}
            currentPitch={currentPitch}
          />
        </div>

        {/* Game Canvas */}
        <div className="mb-6">
          {gameStarted ? (
            <>
              <GameCanvas
                level={level}
                currentFrequency={currentFrequency}
                currentPitch={currentPitch}
                onObstacleCompleted={handleObstacleCompleted}
                completedObstacles={completedObstacles}
                onGameComplete={handleGameComplete}
                onGameOver={handleGameOver}
              />
              <PitchDetector
                onPitchDetected={handlePitchDetected}
                isActive={gameStarted && !gameOver && !levelComplete}
              />
            </>
          ) : (
            <div 
              data-testid="start-game-container"
              className="relative w-full max-w-4xl mx-auto aspect-video bg-white rounded-3xl border-4 border-[#1E1B4B] overflow-hidden shadow-2xl flex items-center justify-center"
            >
              <div className="text-center p-8">
                <Music className="w-20 h-20 text-[#2E9AFF] mx-auto mb-6" />
                <h3 className="text-3xl font-bold text-[#1E1B4B] mb-4">
                  Ready to Sing?
                </h3>
                <p className="text-[#475569] mb-6 max-w-md mx-auto">
                  Make sure your microphone is ready. You'll need to sing the notes shown above to pass obstacles!
                </p>
                <Button
                  onClick={handleStartGame}
                  data-testid="start-game-btn"
                  className="bg-[#2E9AFF] text-white font-bold py-4 px-8 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[0px] active:shadow-none transition-all text-lg"
                >
                  <Volume2 className="w-6 h-6 mr-2" />
                  Start Game
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Pitch Visualizer */}
        {gameStarted && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white p-4 rounded-2xl border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
              <p className="text-sm font-bold text-[#1E1B4B] mb-2">Your Voice:</p>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="h-8 bg-[#E6F4FF] rounded-lg overflow-hidden relative">
                    {currentFrequency && (
                      <div
                        className="h-full bg-[#2E9AFF] rounded-lg transition-all duration-75"
                        style={{ width: `${Math.min((currentFrequency / 800) * 100, 100)}%` }}
                      />
                    )}
                  </div>
                </div>
                <div className="min-w-[100px] text-right">
                  <p className="font-mono text-lg font-bold text-[#1E1B4B]" data-testid="current-pitch-display">
                    {currentPitch || "---"}
                  </p>
                  <p className="text-xs text-[#475569]">
                    {currentFrequency ? `${currentFrequency.toFixed(1)} Hz` : "---"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Level Complete Dialog */}
      <Dialog open={levelComplete} onOpenChange={setLevelComplete}>
        <DialogContent 
          data-testid="level-complete-dialog"
          className="bg-white rounded-3xl border-4 border-[#1E1B4B] shadow-[10px_10px_0px_0px_rgba(0,0,0,0.2)] max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-center mb-4">
              {score >= level.passing_score ? (
                <span className="text-[#00CC66]">🎉 Level Complete!</span>
              ) : (
                <span className="text-[#FFB020]">🎵 Keep Practicing!</span>
              )}
            </DialogTitle>
            <DialogDescription className="text-center space-y-4">
              <div className="bg-[#E6F4FF] p-6 rounded-2xl border-2 border-[#2E9AFF]">
                <p className="text-sm text-[#475569] mb-2">Your Score</p>
                <p className="text-5xl font-bold text-[#2E9AFF]" data-testid="final-score">{score}</p>
                <p className="text-sm text-[#475569] mt-2">
                  Target: {level.passing_score}
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={restartLevel}
                  data-testid="retry-level-btn"
                  className="flex-1 bg-white text-[#1E1B4B] font-bold py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                >
                  Try Again
                </Button>
                {score >= level.passing_score && (
                  <Button
                    onClick={nextLevel}
                    data-testid="next-level-btn"
                    className="flex-1 bg-[#00CC66] text-white font-bold py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                  >
                    Next Level
                  </Button>
                )}
                <Button
                  onClick={() => navigate("/")}
                  data-testid="back-home-btn"
                  className="flex-1 bg-[#2E9AFF] text-white font-bold py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                >
                  Home
                </Button>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Game Over Dialog */}
      <Dialog open={gameOver} onOpenChange={setGameOver}>
        <DialogContent 
          data-testid="game-over-dialog"
          className="bg-white rounded-3xl border-4 border-[#1E1B4B] shadow-[10px_10px_0px_0px_rgba(0,0,0,0.2)] max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-[#FF5252] text-center mb-4">
              Game Over
            </DialogTitle>
            <DialogDescription className="text-center space-y-4">
              <p className="text-[#1E1B4B]">Don't give up! Try again and hit those notes!</p>
              
              <div className="flex gap-3">
                <Button
                  onClick={restartLevel}
                  data-testid="restart-game-btn"
                  className="flex-1 bg-[#2E9AFF] text-white font-bold py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                >
                  Restart
                </Button>
                <Button
                  onClick={() => navigate("/")}
                  className="flex-1 bg-white text-[#1E1B4B] font-bold py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] transition-all"
                >
                  Home
                </Button>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GameScreen;