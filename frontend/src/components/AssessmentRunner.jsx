import React, { useState } from 'react';

function AssessmentRunner({ questions, onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  if (!questions || questions.length === 0) {
    return <div className="glass-card">No questions generated.</div>;
  }

  const currentQ = questions[currentIndex];
  
  const handleOptionSelect = (optionIndex) => {
    setAnswers({
      ...answers,
      [currentQ.id || currentIndex]: optionIndex
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete(answers);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const selectedOptionIndex = answers[currentQ.id || currentIndex];

  return (
    <div className="glass-card question-card">
      <div style={{ marginBottom: '20px', color: 'var(--text-muted)' }}>
        Question {currentIndex + 1} of {questions.length}
      </div>

      <h2 className="question-text">{currentQ.question}</h2>

      <div className="options-grid">
        {currentQ.options && currentQ.options.map((option, idx) => (
          <button
            key={idx}
            className={`option-btn ${selectedOptionIndex === idx ? 'selected' : ''}`}
            onClick={() => handleOptionSelect(idx)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="nav-buttons">
        <button 
          className="secondary-btn" 
          onClick={handlePrev} 
          disabled={currentIndex === 0}
          style={{ visibility: currentIndex === 0 ? 'hidden' : 'visible' }}
        >
          Previous
        </button>
        
        <button 
          className="primary-btn" 
          onClick={handleNext}
          disabled={selectedOptionIndex === undefined}
          style={{ width: 'auto', padding: '10px 30px' }}
        >
          {currentIndex === questions.length - 1 ? 'Submit Assessment' : 'Next'}
        </button>
      </div>
    </div>
  );
}

export default AssessmentRunner;
