import { useCallback, useEffect, useState } from "react";
import { GAMES } from "./games";
import type { GameInfo } from "./games/types";
import { getBest, saveBest } from "./lib/best";

export default function App() {
  const [gameId, setGameId] = useState<string | null>(null);
  const game = GAMES.find((g) => g.id === gameId);

  // the phone's back button (and the browser's) returns from a game to the list
  useEffect(() => {
    const onPop = () => setGameId(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const open = (id: string) => {
    history.pushState({ game: id }, "");
    setGameId(id);
  };

  return game ? <GameScreen key={game.id} game={game} onBack={() => history.back()} /> : <Home onOpen={open} />;
}

function Home({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div className="screen">
      <header className="topbar">
        <h1 className="title">My Games</h1>
      </header>
      <div className="cards">
        {GAMES.map((g) => (
          <button key={g.id} className="card" style={{ "--accent": g.color } as React.CSSProperties} onClick={() => onOpen(g.id)}>
            <span className="card-icon">{g.icon}</span>
            <span className="card-body">
              <span className="card-name">{g.name}</span>
              <span className="card-desc">{g.description}</span>
            </span>
            <span className="card-best">
              <span className="label">שיא</span>
              {getBest(g.id) || "—"}
              {g.unit && getBest(g.id) > 0 && <span className="label">{g.unit}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function GameScreen({ game, onBack }: { game: GameInfo; onBack: () => void }) {
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => getBest(game.id));
  const low = game.best === "low";
  const onScore = useCallback(
    (s: number) => {
      setScore(s);
      setBest(saveBest(game.id, s, low ? "low" : "high"));
    },
    [game.id, low],
  );
  const Game = game.Component;
  return (
    <div className="screen">
      <header className="topbar">
        <button className="back" onClick={onBack} aria-label="חזרה">
          →
        </button>
        <h1 className="title">{game.name}</h1>
        <div className="scores">
          {!low && (
            <div className="score">
              <span className="label">ניקוד</span>
              {score}
            </div>
          )}
          <div className="score">
            <span className="label">{low && game.unit ? `שיא (${game.unit})` : "שיא"}</span>
            {best || "—"}
          </div>
        </div>
      </header>
      <Game onScore={onScore} />
    </div>
  );
}
