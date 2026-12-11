import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";

import {
  Code2,
  Sparkles,
  History,
  Trash2,
  Copy,
  Check,
  Bug,
  Clock,
  Database,
  Loader2,
  RotateCcw,
} from "lucide-react";

import { reviewCode, getHistory, deleteReview } from "./services/api";

import "./App.css";

const initialCode = `class Solution {
    public int sum(int a, int b) {
        return a - b;
    }
}`;

function App() {
  const [code, setCode] = useState(initialCode);
  const [language, setLanguage] = useState("java");
  const [review, setReview] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const requestLock = useRef(false);
  const [processingTime, setProcessingTime] = useState(null);

  // Fetch previous reviews
  useEffect(() => {
    let active = true;

    const fetchHistory = async () => {
      try {
        const response = await getHistory();

        if (active) {
          setHistory(response.data.data);
        }
      } catch (err) {
        console.error("History error:", err);

        if (active) {
          setError("Unable to load review history.");
        }
      }
    };

    fetchHistory();

    return () => {
      active = false;
    };
  }, []);

  // Generate AI review
  const handleReview = async () => {

    if (requestLock.current) return;

    if (!code.trim()) {
        setError("Please enter some code.");
        return;
    }

    requestLock.current = true;

    const startTime = performance.now();

    try {

        setLoading(true);
        setError("");
        setReview(null);
        setCopied(false);
        setProcessingTime(null);

        console.log("Sending review request...");

        const response = await reviewCode(
            code,
            language
        );

        console.log("API Response:", response.data);

        if (!response.data.success || !response.data.data) {
            throw new Error("Invalid response from backend");
        }

        const newReview = response.data.data;

        // Display AI analysis
        setReview(newReview);

        // Update history
        setHistory((previous) => [
            newReview,
            ...previous.filter(
                (item) => item._id !== newReview._id
            )
        ].slice(0, 50));

        setProcessingTime(
            ((performance.now() - startTime) / 1000).toFixed(2)
        );

    } catch (err) {

        console.error("Review Error:", err);

        if (
            err.code === "ECONNABORTED" ||
            err.code === "ETIMEDOUT"
        ) {
            setError("Request timed out. Please try again.");

        } else {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong."
            );
        }

    } finally {

        setLoading(false);
        requestLock.current = false;

        console.log("Loading stopped");

    }
};

  // Open previous review
  const handleOpenReview = (item) => {
    setCode(item.originalCode);
    setLanguage(item.language.toLowerCase());
    setReview(item);
    setError("");
    setCopied(false);
  };

  // Delete review
  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this code review?");

    if (!confirmed) return;

    try {
      setError("");

      await deleteReview(id);

      setHistory((previous) => previous.filter((item) => item._id !== id));

      if (review?._id === id) {
        setReview(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete review.");
    }
  };

  // Copy corrected code
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(review.correctedCode);

      setCopied(true);
    } catch {
      setError("Unable to copy code.");
    }
  };

  // Apply suggested fix
  const handleApplyFix = () => {
    setCode(review.correctedCode);
  };

  // Reset workspace
  const handleReset = () => {
    setCode("");
    setReview(null);
    setError("");
    setCopied(false);
  };

  return (
    <div className="app">
      {/* Navbar */}

      <nav className="navbar">
        <div className="brand">
          <Code2 size={28} />

          <h2>
            CodeAssist <span>AI</span>
          </h2>
        </div>

        <div className="ai-badge">
          <Sparkles size={15} />
          Powered by Gemini
        </div>
      </nav>

      <main className="container">
        {/* Heading */}

        <section className="hero">
          <div className="hero-label">YOUR AI CODING ASSISTANT</div>

          <h1>Write better code.</h1>

          <p>
            Review, debug and improve your code with artificial intelligence.
          </p>
        </section>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {/* Main Workspace */}

        <div className="workspace">
          {/* Code Editor */}

          <section className="panel">
            <div className="panel-header">
              <h3>
                <Code2 size={19} />
                Code Editor
              </h3>

              <select
                value={language}
                disabled={loading}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setReview(null);
                }}
              >
                <option value="java">Java</option>

                <option value="javascript">JavaScript</option>

                <option value="python">Python</option>

                <option value="cpp">C++</option>

                <option value="typescript">TypeScript</option>

                <option value="c">C</option>
              </select>
            </div>

            <Editor
              height="420px"
              theme="vs-dark"
              language={language}
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                fontSize: 14,
                minimap: {
                  enabled: false,
                },
                automaticLayout: true,
                wordWrap: "on",
                scrollBeyondLastLine: false,
                readOnly: loading,
                padding: {
                  top: 15,
                },
              }}
            />

            <div className="editor-footer">
              <button
                className="secondary-btn"
                onClick={handleReset}
                disabled={loading}
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                className="primary-btn"
                onClick={handleReview}
                disabled={loading || !code.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="spinner" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Review Code
                  </>
                )}
              </button>
            </div>
          </section>

          {/* AI Review Panel */}

          <section className="panel">
            <div className="panel-header">
              <h3>
                <Sparkles size={19} />
                AI Analysis
              </h3>

              {!loading && review && (
    <div className="review-status">

        {processingTime && (
            <span className="response-time">
                <Clock size={14} />
                {processingTime}s
            </span>
        )}

        <span className="bug-count">
            {review.bugs?.length || 0} issues found
        </span>

    </div>
)}
            </div>

            <div className="review-content">
              {loading ? (
                <div className="empty-state">
                  <Loader2 size={42} className="spinner" />

                  <h3>Analyzing your code</h3>

                  <p>Checking for bugs and possible improvements.</p>
                </div>
              ) : !review ? (
                <div className="empty-state">
                  <Sparkles size={48} />

                  <h3>No analysis yet</h3>

                  <p>Enter your code and click Review Code to get started.</p>
                </div>
              ) : (
                <>
                  <div className="result-section">
                    <h3>Summary</h3>

                    <p>{review.summary}</p>
                  </div>

                  <div className="result-section">
                    <h3>
                      <Bug size={18} />
                      Detected Issues
                    </h3>

                    {review.bugs?.length === 0 && <p>No issues detected.</p>}

                    {review.bugs?.map((bug, index) => (
                      <div className="bug-card" key={index}>
                        <div className="bug-header">
                          <span>Line {bug.line}</span>

                          <span
                            className={`severity ${bug.severity?.toLowerCase()}`}
                          >
                            {bug.severity}
                          </span>
                        </div>

                        <h4>{bug.issue}</h4>

                        <p>{bug.solution}</p>
                      </div>
                    ))}
                  </div>

                  <div className="result-section">
                    <div className="section-heading">
                      <h3>Corrected Code</h3>

                      <button
                        className="icon-btn"
                        onClick={handleCopy}
                        title="Copy corrected code"
                        aria-label="Copy corrected code"
                      >
                        {copied ? <Check size={17} /> : <Copy size={17} />}
                      </button>
                    </div>

                    <pre className="corrected-code">
                      <code>{review.correctedCode}</code>
                    </pre>

                    <button className="apply-btn" onClick={handleApplyFix}>
                      Apply Suggested Fix
                    </button>
                  </div>

                  <div className="complexity-grid">
                    <div className="complexity-card">
                      <Clock size={20} />

                      <p>Time Complexity</p>

                      <h3>{review.timeComplexity}</h3>
                    </div>

                    <div className="complexity-card">
                      <Database size={20} />

                      <p>Space Complexity</p>

                      <h3>{review.spaceComplexity}</h3>
                    </div>
                  </div>

                  <div className="result-section">
                    <h3>Explanation</h3>

                    <p>{review.explanation}</p>
                  </div>

                  <div className="result-section">
                    <h3>Suggestions</h3>

                    <ul className="suggestions">
                      {review.suggestions?.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Review History */}

        <section className="panel history-panel">
          <div className="panel-header">
            <h3>
              <History size={20} />
              Review History
            </h3>

            <span className="muted">{history.length} reviews</span>
          </div>

          {history.length === 0 ? (
            <p className="history-empty">No review history available.</p>
          ) : (
            history.map((item) => (
              <div className="history-item" key={item._id}>
                <button
                  className="history-info"
                  disabled={loading}
                  onClick={() => handleOpenReview(item)}
                >
                  <Code2 size={21} />

                  <div>
                    <h4>{item.language}</h4>

                    <p>{item.summary}</p>

                    <small>{new Date(item.createdAt).toLocaleString()}</small>
                  </div>
                </button>

                <button
                  className="delete-btn"
                  disabled={loading}
                  title="Delete review"
                  aria-label="Delete review"
                  onClick={() => handleDelete(item._id)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </section>

        <footer>
          AI suggestions may contain errors. Always review and test your code
          before use. Do not submit confidential code or API keys.
        </footer>
      </main>
    </div>
  );
}

export default App;
