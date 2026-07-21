import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

const PARAGRAPHS = [
  "The quick brown fox jumps over the lazy dog. Programming is a skill that requires practice and patience. React is a JavaScript library for building user interfaces. Consistent effort leads to mastery and confidence.",
  "Typing speed is measured in words per minute. Accuracy is just as important as speed. Focus on typing correctly first, then gradually increase your pace. The internet has revolutionized how we communicate and learn.",
  "JavaScript is the language of the web. Functional components and hooks make React development easier. State management is crucial for building interactive applications. Clean code is readable and maintainable."
];

const App = () => {
  const [paragraph, setParagraph] = useState('');
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [charStatus, setCharStatus] = useState([]); // 'correct', 'incorrect', 'pending'

  const inputRef = useRef(null);
  const startTimeRef = useRef(null);

  // Start game
  const startGame = useCallback(() => {
    const randomPara = PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)];
    setParagraph(randomPara);
    setInput('');
    setTimeLeft(60);
    setIsActive(true);
    setIsFinished(false);
    setCharStatus(Array(randomPara.length).fill('pending'));
    startTimeRef.current = Date.now();
    inputRef.current?.focus();
  }, []);

  // Timer countdown
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      setIsFinished(true);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Handle typing and validation
  const handleInputChange = (e) => {
    if (!isActive &&!isFinished) setIsActive(true);

    const value = e.target.value;
    setInput(value);

    // Character by character validation
    const newStatus = paragraph.split('').map((char, i) => {
      if (i >= value.length) return 'pending';
      return value[i] === char? 'correct' : 'incorrect';
    });
    setCharStatus(newStatus);

    // Auto finish if user completes paragraph
    if (value.length >= paragraph.length) {
      setIsActive(false);
      setIsFinished(true);
    }
  };

  // Calculate WPM and Accuracy
  const calculateStats = () => {
    const wordsTyped = input.trim().split(/\s+/).length;
    const timeUsed = 60 - timeLeft;
    const minutes = timeUsed > 0? timeUsed / 60 : 1/60;
    const wpm = Math.round(wordsTyped / minutes);

    const correctChars = charStatus.filter(s => s === 'correct').length;
    const totalTyped = input.length;
    const accuracy = totalTyped > 0? Math.round((correctChars / totalTyped) * 100) : 100;

    return { wpm: isNaN(wpm)? 0 : wpm, accuracy: isNaN(accuracy)? 100 : accuracy };
  };

  const { wpm, accuracy } = calculateStats();

  const resetGame = () => {
    setIsActive(false);
    setIsFinished(false);
    setTimeLeft(60);
    setInput('');
    setParagraph('');
    setCharStatus([]);
  };

  return (
    <div className="typing-container">
      <h1>⚡ Typing Speed Test</h1>

      <div className="stats-bar">
        <div className="stat">
          <span>Time</span>
          <strong className={timeLeft <= 10? 'danger' : ''}>{timeLeft}s</strong>
        </div>
        <div className="stat">
          <span>WPM</span>
          <strong>{wpm}</strong>
        </div>
        <div className="stat">
          <span>Accuracy</span>
          <strong>{accuracy}%</strong>
        </div>
      </div>

      {!paragraph && (
        <button className="btn primary" onClick={startGame}>Start Test</button>
      )}

      {paragraph && (
        <>
          {/* 1. TEXT DISPLAY WITH HIGHLIGHT */}
          <div className="paragraph-box">
            {paragraph.split('').map((char, i) => (
              <span key={i} className={`char ${charStatus[i]} ${i === input.length? 'current' : ''}`}>
                {char}
              </span>
            ))}
          </div>

          {/* 2. INPUT BOX */}
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            disabled={!isActive &&!isFinished}
            placeholder="Start typing here..."
            className="typing-input"
            rows="4"
          />

          <div className="controls">
            <button className="btn" onClick={startGame}>New Paragraph</button>
            <button className="btn" onClick={resetGame}>Reset</button>
          </div>
        </>
      )}

      {/* 5. RESULTS SCREEN */}
      {isFinished && (
        <div className="result-popup">
          <h2>🎉 Test Completed!</h2>
          <div className="result-stats">
            <p><b>WPM:</b> {wpm}</p>
            <p><b>Accuracy:</b> {accuracy}%</p>
            <p><b>Characters Typed:</b> {input.length}</p>
          </div>
          <button className="btn primary" onClick={startGame}>Try Again</button>
        </div>
      )}
    </div>
  );
};

export default App;