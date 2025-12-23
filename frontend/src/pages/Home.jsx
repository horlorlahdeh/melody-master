import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Play, Music, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const navigate = useNavigate();
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTutorial, setShowTutorial] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = async () => {
    try {
      // Initialize levels first
      await axios.post(`${API}/init-levels`);
      
      // Fetch all levels
      const response = await axios.get(`${API}/levels`);
      setLevels(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error initializing game:", error);
      toast.error("Failed to load game levels");
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API}/leaderboard`);
      setLeaderboard(response.data);
      setShowLeaderboard(true);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      toast.error("Failed to load leaderboard");
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return "bg-[#00CC66] text-white";
      case "medium":
        return "bg-[#FFB020] text-white";
      case "hard":
        return "bg-[#FF5252] text-white";
      default:
        return "bg-[#2E9AFF] text-white";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9E6] flex items-center justify-center">
        <div className="text-center">
          <Music className="w-16 h-16 text-[#2E9AFF] animate-bounce mx-auto mb-4" />
          <p className="text-xl font-bold text-[#1E1B4B]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9E6] py-12 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-[#1E1B4B] mb-4"
            data-testid="game-title"
          >
            Melody Master
          </h1>
          <p className="text-lg sm:text-xl text-[#475569] mb-8">
            Sing the right notes to overcome obstacles and reach new heights!
          </p>
          
          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              onClick={() => setShowTutorial(true)}
              data-testid="how-to-play-btn"
              className="bg-white text-[#1E1B4B] font-bold py-4 px-8 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[0px] active:shadow-none transition-all"
            >
              How to Play
            </Button>
            <Button
              onClick={fetchLeaderboard}
              data-testid="leaderboard-btn"
              className="bg-[#FF4785] text-white font-bold py-4 px-8 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[0px] active:shadow-none transition-all"
            >
              <Trophy className="w-5 h-5 mr-2" />
              Leaderboard
            </Button>
          </div>
        </div>

        {/* Level Selection */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-[#1E1B4B] mb-6 text-center">Choose Your Level</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {levels.map((level) => (
              <div
                key={level.id}
                data-testid={`level-card-${level.level_number}`}
                className="bg-white rounded-3xl border-2 border-[#1E1B4B] p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[8px_8px_0px_0px_rgba(46,154,255,0.4)] transition-all cursor-pointer level-card-hover"
                onClick={() => navigate(`/game/${level.level_number}`)}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold text-[#1E1B4B]">
                    Level {level.level_number}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${getDifficultyColor(level.difficulty)}`}>
                    {level.difficulty}
                  </span>
                </div>
                
                <p className="text-[#475569] mb-4">{level.description}</p>
                
                <div className="flex items-center gap-2 mb-4">
                  <Music className="w-5 h-5 text-[#2E9AFF]" />
                  <span className="text-sm text-[#475569]">
                    {level.target_notes.length} Notes
                  </span>
                </div>

                <Button
                  data-testid={`play-level-${level.level_number}-btn`}
                  className="w-full bg-[#2E9AFF] text-white font-bold py-3 rounded-full border-2 border-[#1E1B4B] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[-2px] active:translate-y-[0px] active:shadow-none transition-all"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Level
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tutorial Dialog */}
      <Dialog open={showTutorial} onOpenChange={setShowTutorial}>
        <DialogContent 
          data-testid="tutorial-dialog"
          className="bg-white rounded-3xl border-4 border-[#1E1B4B] shadow-[10px_10px_0px_0px_rgba(0,0,0,0.2)] max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-[#1E1B4B] mb-4">
              How to Play
            </DialogTitle>
            <DialogDescription asChild>
              <div className="text-[#1E1B4B] text-base space-y-4">
                <div className="bg-[#E6F4FF] p-4 rounded-2xl border-2 border-[#2E9AFF]">
                  <h4 className="font-bold text-lg mb-2 text-[#1E1B4B]">🎤 Use Your Voice</h4>
                  <p>Allow microphone access when prompted. Sing the notes shown on the musical staff to control your character.</p>
                </div>
                
                <div className="bg-[#E6F4FF] p-4 rounded-2xl border-2 border-[#2E9AFF]">
                  <h4 className="font-bold text-lg mb-2 text-[#1E1B4B]">🎵 Hit the Right Notes</h4>
                  <p>Each obstacle requires a specific note. Match your pitch to the target note to pass platforms or open gates.</p>
                </div>
                
                <div className="bg-[#E6F4FF] p-4 rounded-2xl border-2 border-[#2E9AFF]">
                  <h4 className="font-bold text-lg mb-2 text-[#1E1B4B]">🎯 Progressive Difficulty</h4>
                  <p>As you advance through levels, the notes get higher and trickier. Practice your vocal range!</p>
                </div>
                
                <div className="bg-[#FFB020]/20 p-4 rounded-2xl border-2 border-[#FFB020]">
                  <h4 className="font-bold text-lg mb-2 text-[#1E1B4B]">💡 Tips</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Watch the pitch visualizer to see your current note</li>
                    <li>The musical staff shows which notes you need to hit</li>
                    <li>Green feedback means you're on target!</li>
                    <li>Take your time and warm up your voice before starting</li>
                  </ul>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Leaderboard Dialog */}
      <Dialog open={showLeaderboard} onOpenChange={setShowLeaderboard}>
        <DialogContent 
          data-testid="leaderboard-dialog"
          className="bg-white rounded-3xl border-4 border-[#1E1B4B] shadow-[10px_10px_0px_0px_rgba(0,0,0,0.2)] max-w-2xl"
        >
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold text-[#1E1B4B] mb-4">
              <Trophy className="w-8 h-8 inline-block mr-2 text-[#FFB020]" />
              Leaderboard
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {leaderboard.length === 0 ? (
              <p className="text-center text-[#475569] py-8">No scores yet. Be the first to play!</p>
            ) : (
              leaderboard.map((entry, index) => (
                <div
                  key={entry.user_id}
                  data-testid={`leaderboard-entry-${index}`}
                  className="bg-[#E6F4FF] p-4 rounded-2xl border-2 border-[#2E9AFF] flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-[#1E1B4B] w-8">
                      #{index + 1}
                    </span>
                    <div>
                      <p className="font-bold text-[#1E1B4B]">{entry.user_id}</p>
                      <p className="text-sm text-[#475569]">
                        {entry.levels_completed} level{entry.levels_completed !== 1 ? 's' : ''} completed
                      </p>
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-[#2E9AFF]">
                    {entry.total_score}
                  </span>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Home;