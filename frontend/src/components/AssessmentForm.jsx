import React, { useState } from 'react';

function AssessmentForm({ onSubmit }) {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [numQuestions, setNumQuestions] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    onSubmit({ topic: topic.trim(), difficulty, numQuestions: parseInt(numQuestions, 10) });
  };

  return (
    <div className="glass-card">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="topic">What would you like to be tested on?</label>
          <input
            id="topic"
            type="text"
            className="form-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., React Hooks, Machine Learning, World War II"
            required
            autoComplete="off"
          />
        </div>

        <div className="form-group">
          <label htmlFor="difficulty">Difficulty Level</label>
          <select 
            id="difficulty" 
            className="form-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: '30px' }}>
          <label htmlFor="numQuestions">Number of Questions</label>
          <input
            id="numQuestions"
            type="number"
            className="form-input"
            value={numQuestions}
            onChange={(e) => setNumQuestions(e.target.value)}
            min="1"
            max="20"
            required
          />
        </div>

        <button 
          type="submit" 
          className="primary-btn"
          disabled={!topic.trim()}
        >
          Generate Assessment
        </button>
      </form>
    </div>
  );
}

export default AssessmentForm;
