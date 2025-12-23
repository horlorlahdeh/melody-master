import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import GameScreen from "@/pages/GameScreen";
import { Toaster } from "@/components/ui/sonner";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/quicksand/500.css";
import "@fontsource/quicksand/700.css";
import "@/App.css";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game/:levelNumber" element={<GameScreen />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
    </div>
  );
}

export default App;