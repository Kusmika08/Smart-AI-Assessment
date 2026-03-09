import React, { useState } from 'react';
import './index.css';
import AssessmentForm from './components/AssessmentForm';
import AssessmentRunner from './components/AssessmentRunner';
import AssessmentResults from './components/AssessmentResults';

const API_URL = 'http://localhost:5002/api';

function App() {
  const [appState, setAppState] = useState('form'); 
  const [assessmentData, setAssessmentData] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [evaluationResults, setEvaluationResults] = useState(null);

  const handleGenerate = async (formData) => {
    setAppState('generating');
    try {
      const response = await fetch(`${API_URL}/generate-assessment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Failed to generate assessment');
      
      const data = await response.json();
      setAssessmentData(data);
      setAppState('taking');
      setUserAnswers({});
    } catch (error) {
      console.error(error);
      alert('Error generating assessment. Please try again.');
      setAppState('form');
    }
  };

  const handleAssessmentComplete = async (answers) => {
    setUserAnswers(answers);
    setAppState('evaluating');
    
    try {
      const response = await fetch(`${API_URL}/evaluate-assessment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questions: assessmentData,
          userAnswers: answers
        })
      });

      if (!response.ok) throw new Error('Failed to evaluate assessment');

      const data = await response.json();
      setEvaluationResults(data);
      setAppState('results');
    } catch (error) {
      console.error(error);
      alert('Error evaluating assessment. Please try again.');
      setAppState('taking');
    }
  };

  const handleRestart = () => {
    setAssessmentData(null);
    setUserAnswers({});
    setEvaluationResults(null);
    setAppState('form');
  };

  return (
    <div className="app-container">
      <h1 className="gradient-text">Smart AI Assessment</h1>
      <p className="subtitle">AI-powered knowledge validation & learning</p>

      {appState === 'form' && (
        <AssessmentForm onSubmit={handleGenerate} />
      )}

      {appState === 'generating' && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div className="loader" style={{ width: '40px', height: '40px', margin: '0 auto 20px' }}></div>
          <h2>Crafting Your Assessment...</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>
            Our AI is generating customized questions based on your criteria.
          </p>
        </div>
      )}

      {appState === 'taking' && assessmentData && (
        <AssessmentRunner 
          questions={assessmentData} 
          onComplete={handleAssessmentComplete} 
        />
      )}

      {appState === 'evaluating' && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
           <div className="loader" style={{ width: '40px', height: '40px', margin: '0 auto 20px' }}></div>
           <h2>Evaluating Your Answers...</h2>
           <p style={{ color: 'var(--text-muted)', marginTop: '10px' }}>
            Our AI is analyzing your responses and generating detailed feedback.
          </p>
        </div>
      )}

      {appState === 'results' && evaluationResults && (
        <AssessmentResults 
          results={evaluationResults}
          questions={assessmentData}
          onRestart={handleRestart}
        />
      )}

    </div>
  );
}

export default App;
