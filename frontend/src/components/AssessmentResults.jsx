import React from 'react';

function AssessmentResults({ results, questions, onRestart }) {
  if (!results || !results.detailedFeedback) {
    return (
      <div className="glass-card">
        <h2>Evaluation Failed</h2>
        <p>There was an error parsing the evaluation results.</p>
        <button className="primary-btn" onClick={onRestart} style={{ marginTop: '20px' }}>
          Try Again
        </button>
      </div>
    );
  }

  const { score, total, feedback, detailedFeedback } = results;
  const percentage = Math.round((score / total) * 100);

  return (
    <div className="glass-card">
      <div className="results-header">
        <h2>Assessment Complete!</h2>
        <div className="score-circle">
          {percentage}%
        </div>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>
          You scored {score} out of {total}
        </p>
        <p style={{ marginTop: '15px', fontStyle: 'italic' }}>
          {feedback}
        </p>
      </div>

      <h3 style={{ marginBottom: '20px', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
        Detailed Feedback
      </h3>

      <div>
        {detailedFeedback.map((item, idx) => {
          const q = questions.find(qItem => String(qItem.id) === String(item.questionId)) || questions[idx];
          
          return (
            <div key={idx} className={`feedback-item ${item.isCorrect ? 'correct' : 'incorrect'}`}>
              <div className="feedback-question">
                 Q{idx + 1}: {q ? q.question : 'Unknown Question'}
              </div>
              <div className="feedback-explanation">
                <strong>{item.isCorrect ? 'Correct!' : 'Incorrect.'}</strong> {item.explanation}
              </div>
            </div>
          );
        })}
      </div>

      <button className="primary-btn" onClick={onRestart} style={{ marginTop: '30px' }}>
        Generate New Assessment
      </button>
    </div>
  );
}

export default AssessmentResults;
