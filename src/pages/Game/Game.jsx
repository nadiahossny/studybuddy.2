import React, { useState, useEffect } from "react";
import { useData } from "../../hooks/useData";
import styles from "./Game.module.css";

const CARD_SETS = {
  easy: { pairs: 6, cards: ["🍎", "🍌", "🍇", "🍓", "🥝", "🍑"] },
  medium: {
    pairs: 8,
    cards: ["📚", "✏️", "💡", "🧠", "🎯", "💻", "🔬", "📈"],
  },
  hard: {
    pairs: 12,
    cards: [
      "🌟",
      "🎨",
      "🎭",
      "🎪",
      "🎬",
      "🎮",
      "🎲",
      "🧩",
      "🎸",
      "🎺",
      "🎻",
      "🥁",
    ],
  },
};

export default function Game() {
  const { addLog } = useData();
  const [difficulty, setDifficulty] = useState("medium");
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [timer, setTimer] = useState(0);
  const [bestScores, setBestScores] = useState(() => {
    return (
      JSON.parse(localStorage.getItem("gameScores")) || {
        easy: null,
        medium: null,
        hard: null,
      }
    );
  });

  // Timer effect
  useEffect(() => {
    let interval;
    if (gameStarted && !gameWon) {
      interval = setInterval(() => setTimer((t) => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [gameStarted, gameWon]);

  // Check win condition
  useEffect(() => {
    if (
      gameStarted &&
      cards.length > 0 &&
      matched.length === cards.length / 2
    ) {
      setTimeout(() => {
        setGameWon(true);
        addLog(`Won memory game on ${difficulty} level in ${moves} moves!`);

        // Update best score
        if (!bestScores[difficulty] || moves < bestScores[difficulty].moves) {
          const newScores = {
            ...bestScores,
            [difficulty]: { moves, time: timer },
          };
          setBestScores(newScores);
          localStorage.setItem("gameScores", JSON.stringify(newScores));
        }
      }, 0);
    }
  }, [
    matched,
    gameStarted,
    cards.length,
    difficulty,
    moves,
    timer,
    addLog,
    bestScores,
  ]);

  // Handle card click
  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      if (cards[first].emoji === cards[second].emoji) {
        setTimeout(() => {
          setMatched((prev) => [...prev, first, second]);
          setFlipped([]);
          setMoves((prev) => prev + 1);
        }, 0);
      } else {
        setTimeout(() => setFlipped([]), 600);
        setTimeout(() => {
          setMoves((prev) => prev + 1);
        }, 0);
      }
    }
  }, [flipped, cards]);

  const startGame = () => {
    const cardSet = CARD_SETS[difficulty];
    const shuffled = [...cardSet.cards, ...cardSet.cards]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({ id: index, emoji }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameStarted(true);
    setGameWon(false);
    setTimer(0);
  };

  const toggleCard = (index) => {
    if (
      !gameStarted ||
      gameWon ||
      flipped.includes(index) ||
      matched.includes(index)
    ) {
      return;
    }
    if (flipped.length < 2) {
      setFlipped([...flipped, index]);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const isCardFlipped = (index) =>
    flipped.includes(index) || matched.includes(index);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>🎮 Memory Card Game</h1>
        <p className={styles.subtitle}>
          Test your memory and beat your personal best!
        </p>
      </div>

      {/* Difficulty Selection */}
      <div className={styles.difficultyCard}>
        <h3>Choose Difficulty</h3>
        <div className={styles.difficultyButtons}>
          {Object.entries(CARD_SETS).map(([level, data]) => (
            <button
              key={level}
              className={`${styles.diffBtn} ${
                difficulty === level ? styles.active : ""
              }`}
              onClick={() => setDifficulty(level)}
              disabled={gameStarted}
            >
              <div className={styles.diffLevel}>
                {level === "easy" && "🟢"}
                {level === "medium" && "🟡"}
                {level === "hard" && "🔴"}
              </div>
              <div className={styles.diffInfo}>
                <div className={styles.diffName}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </div>
                <div className={styles.diffPairs}>{data.pairs} Pairs</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Game Stats */}
      {gameStarted && (
        <div className={styles.statsBar}>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Moves</span>
            <span className={styles.statValue}>{moves}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Time</span>
            <span className={styles.statValue}>{formatTime(timer)}</span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statLabel}>Matched</span>
            <span className={styles.statValue}>
              {matched.length / 2} / {cards.length / 2}
            </span>
          </div>
        </div>
      )}

      {/* Game Board */}
      {!gameStarted ? (
        <div className={styles.startScreen}>
          <div className={styles.startContent}>
            <h2>Ready to play?</h2>
            <p>
              Select a difficulty level and match all the cards. The fewer moves
              and less time, the better!
            </p>
            {bestScores[difficulty] && (
              <div className={styles.bestScore}>
                <h4>Your Best Score</h4>
                <p>
                  {bestScores[difficulty].moves} moves in{" "}
                  {formatTime(bestScores[difficulty].time)}
                </p>
              </div>
            )}
            <button className={styles.startBtn} onClick={startGame}>
              Start Game
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.gameBoard}>
            {cards.map((card, index) => (
              <div
                key={card.id}
                className={`${styles.card} ${
                  isCardFlipped(index) ? styles.flipped : ""
                } ${matched.includes(index) ? styles.matched : ""}`}
                onClick={() => toggleCard(index)}
              >
                <div className={styles.cardInner}>
                  <div className={styles.cardFace + " " + styles.cardFront}>
                    ?
                  </div>
                  <div className={styles.cardFace + " " + styles.cardBack}>
                    {card.emoji}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {gameWon && (
            <div className={styles.winScreen}>
              <div className={styles.winContent}>
                <h2>🎉 You Won!</h2>
                <p className={styles.winStats}>
                  {moves} moves • {formatTime(timer)}
                </p>
                {bestScores[difficulty] &&
                  bestScores[difficulty].moves === moves && (
                    <p className={styles.newRecord}>🏆 New Record!</p>
                  )}
                <div className={styles.winActions}>
                  <button className={styles.playAgainBtn} onClick={startGame}>
                    Play Again
                  </button>
                  <button
                    className={styles.changeDiffBtn}
                    onClick={() => {
                      setGameStarted(false);
                      setGameWon(false);
                    }}
                  >
                    Change Difficulty
                  </button>
                </div>
              </div>
            </div>
          )}

          {!gameWon && (
            <button
              className={styles.quitBtn}
              onClick={() => {
                setGameStarted(false);
                setGameWon(false);
              }}
            >
              Quit Game
            </button>
          )}
        </>
      )}

      {/* Best Scores */}
      <div className={styles.scoresCard}>
        <h3>🏆 Best Scores</h3>
        <div className={styles.scoresList}>
          {Object.entries(CARD_SETS).map(([level]) => (
            <div key={level} className={styles.scoreItem}>
              <div className={styles.scoreLevel}>
                {level === "easy" && "🟢 Easy"}
                {level === "medium" && "🟡 Medium"}
                {level === "hard" && "🔴 Hard"}
              </div>
              <div className={styles.scoreValue}>
                {bestScores[level] ? (
                  <>
                    <span>{bestScores[level].moves} moves</span>
                    <span className={styles.scoreTime}>
                      {formatTime(bestScores[level].time)}
                    </span>
                  </>
                ) : (
                  <span className={styles.noScore}>No record yet</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
