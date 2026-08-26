import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [screen, setScreen] = useState("form");

 
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("easy");
  const [number, setNumber] = useState(10);
  const [mode, setMode] = useState("english")


  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);

  
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!topic.trim()) {
      alert("Please enter a topic");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:8080/api/quize",
        {
          topic: topic,
          level: level,
          number: Number(number),
          mode: mode
        }
      );

      let quizData = response.data;

      if (typeof quizData === "string") {
        quizData = JSON.parse(quizData);
      }

      setQuestions(quizData);
      setAnswers(new Array(quizData.length).fill(-1));
      setCurrentQuestion(0);
      setScreen("quiz");
    } catch (error) {
      console.error("Quiz Error:", error);
      alert("Unable to generate quiz");
    } finally {
      setLoading(false);
    }
  };


  const handleAnswer = (optionIndex) => {
    const updatedAnswers = [...answers];

    updatedAnswers[currentQuestion] = optionIndex;

    setAnswers(updatedAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };


  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleQuizSubmit = () => {
    let correct = 0;

    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });

    const total = questions.length;
    const wrong = total - correct;
    const percentage = ((correct / total) * 100).toFixed(2);

    setResult({
      total,
      correct,
      wrong,
      percentage,
    });

    setScreen("result");
  };


  const handleTakeAgain = () => {
    setQuestions([]);
    setAnswers([]);
    setCurrentQuestion(0);
    setResult(null);

    setScreen("form");
  };


  if (screen === "form") {
    return (
      <div className="page-container">
        <div className="form-card">
          <h1>Mock Test</h1>

          <p className="subtitle">
            Test Your Knowledge & Improve
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label>Topic</label>

              <input
                type="text"
                placeholder="Enter topic e.g. DSA"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Number of Questions</label>

              <input
                type="number"
                min="1"
                max="50"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Difficulty</label>

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div className="form-group">
              <label>Medium</label>

              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="english">English</option>
                <option value="hindi">Hindi</option>
              </select>
            </div>

            <button
              className="primary-btn full-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? "Generating Questions..." : "Take Test"}
            </button>

          </form>
        </div>
      </div>
    );
  }


  if (screen === "quiz") {
    const question = questions[currentQuestion];

    return (
      <div className="page-container">
        <div className="quiz-card">

          <div className="quiz-header">
            <h2>{topic.toUpperCase()} TEST</h2>

            <span>
              Question {currentQuestion + 1} / {questions.length}
            </span>
          </div>

          <div className="progress-container">
            <div
              className="progress-bar"
              style={{
                width: `${
                  ((currentQuestion + 1) / questions.length) * 100
                }%`,
              }}
            />
          </div>

          <h2 className="question">
            {question.question}
          </h2>

          <div className="options-container">

            {question.options.map((option, index) => {
              const selected =
                answers[currentQuestion] === index;

              return (
                <button
                  key={index}
                  className={`option ${
                    selected ? "selected-option" : ""
                  }`}
                  onClick={() => handleAnswer(index)}
                >
                  <span className="option-number">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span>{option}</span>
                </button>
              );
            })}

          </div>

          <div className="navigation">

            <button
              className="secondary-btn"
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
            >
              ← Previous
            </button>

            {currentQuestion === questions.length - 1 ? (
              <button
                className="submit-btn"
                onClick={handleQuizSubmit}
              >
                Submit Test
              </button>
            ) : (
              <button
                className="primary-btn"
                onClick={handleNext}
              >
                Next →
              </button>
            )}

          </div>

        </div>
      </div>
    );
  }


  if (screen === "result") {
    return (
      <div className="page-container">
        <div className="result-card">

          <h1>Test Completed 🎉</h1>

          <p className="subtitle">
            Here is your test analysis
          </p>

          <div className="score-circle">
            <strong>{result.percentage}%</strong>
            <span>Score</span>
          </div>

          <div className="stats">

            <div className="stat total">
              <span>Total</span>
              <strong>{result.total}</strong>
            </div>

            <div className="stat correct">
              <span>Correct</span>
              <strong>{result.correct}</strong>
            </div>

            <div className="stat wrong">
              <span>Wrong</span>
              <strong>{result.wrong}</strong>
            </div>

          </div>

          <div className="analysis">

            <h2>Question Analysis</h2>

            {questions.map((question, index) => {

              const userAnswer = answers[index];

              const isCorrect =
                userAnswer === question.correctAnswer;

              return (
                <div
                  key={index}
                  className={`analysis-item ${
                    isCorrect
                      ? "analysis-correct"
                      : "analysis-wrong"
                  }`}
                >

                  <h3>
                    Q{index + 1}. {question.question}
                  </h3>

                  <p>
                    <strong>Your Answer: </strong>

                    {userAnswer === -1
                      ? "Not Attempted"
                      : question.options[userAnswer]}
                  </p>

                  <p>
                    <strong>Correct Answer: </strong>

                    {question.options[question.correctAnswer]}
                  </p>

                  <p className="explanation">
                    <strong>Explanation: </strong>
                    {question.explanation}
                  </p>

                  <span
                    className={
                      isCorrect
                        ? "correct-text"
                        : "wrong-text"
                    }
                  >
                    {isCorrect
                      ? "✓ Correct"
                      : "✗ Wrong"}
                  </span>

                </div>
              );
            })}

          </div>

          <button
            className="primary-btn take-again-btn"
            onClick={handleTakeAgain}
          >
            Take Again
          </button>

        </div>
      </div>
    );
  }

  return null;
}

export default App;
