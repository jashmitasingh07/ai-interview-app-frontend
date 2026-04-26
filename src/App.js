import {  useState } from 'react';
import './App.css';

function App() {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState('')
  const [ques, setQues] = useState('')
  const [ans, setAns] = useState([])
  const [feedback, setFeedback] = useState('')
  const [currentQues, setCurrentQues] = useState(0)
  const [currentAns, setCurrentAns] = useState('')
  const [loading, setLoading] = useState(false)
  

  const API = 'https://ai-interview-app-1-vlfk.onrender.com/api/interview';

  const GenerateQues =async()=>{
    setLoading(true);
    try{
      const res = await fetch(`${API}/generating`,{
        method: 'POST',
        headers:{'Content-Type': 'application/json'},
        body: JSON.stringify({role })
      });
      const newQues = await res.json();
      setQues(newQues.generate);
    } catch (err){
      console.log('Add ques:', err);
    }
    setStep(3);
    setLoading(false);
  }

  const submitAns = async()=>{
    setLoading(true);
    const allAnswers = [...ans,currentAns];
    setAns(allAnswers);
    try{
      const res = await fetch(`${API}/getfeedback`,{
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({role, questions: ques, answers: allAnswers})
      });
      const data = await res.json();
      setFeedback(data.feedback);

      await fetch(`${API}/feedback`,{
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({role, questions: ques, answers: allAnswers, feedback:data.feedback})
      });
    } catch(err){
      console.log('Feedback', err);
    }
    setStep(4);
    setLoading(false);
  }

  const formattedQuestions = ques
    ? ques.split(/\d+\.\s/).filter(q => q.trim() !== '')
    : [];
  
  const handleNext = ()=>{
    setAns([...ans, currentAns]);
    setCurrentAns('');
    setCurrentQues(currentQues+1);
  }

  const formattedFeedback = feedback
  ? feedback.split('\n')
    .filter(s => s.includes('FEEDBACK'))
    .map(s => s.replace(/Q\d+_FEEDBACK:/, '').trim())
  : [];

  const formattedScore = feedback
  ? feedback.split('\n')
    .filter(s => s.includes('SCORE'))
    .map(s => s.replace(/Q\d+_SCORE:/, '').trim())
  : [];
  
   


  return (
    <div>
    {step === 1 &&
     <div className="App">
      <h1>Welcome to </h1>
      <h1>AI INTERVIEW APP</h1>
      <button onClick={()=>setStep(2)}>Let's Start</button>
     </div>}
    {step === 2 && 
     <div>
      <input placeholder="Enter your Role" value={role} onChange={e => setRole(e.target.value)} ></input>
      <button onClick={GenerateQues}>Generate Questions</button>
      {loading && <p>AI Generating Questions</p>}
     </div>
    }
    {step === 3 && 
    <div>
      {loading && <p>AI Generating Feedback</p>}
      <p>{formattedQuestions[currentQues]}</p>
      <input value={currentAns} onChange={e => setCurrentAns(e.target.value)}></input>
      {currentQues < 4 
      ? <button onClick={handleNext}>Next</button>
      : <button onClick={submitAns}>Submit</button>
      }
    </div>}
    {step === 4 &&
    <div>
    {formattedQuestions.map((q, index) => (
      <div key={index}>
       <p><strong>Question {index+1}:</strong> {q}</p>
       <p><strong>Your Answer:</strong> {ans[index]}</p>
       <p><strong>Feedback:</strong> {formattedFeedback[index]}</p>
       <p><strong>Score:</strong> {formattedScore[index]}</p>
       
      </div>
    ))} 
    <button onClick={()=>{
      setStep(1);
      setRole('');
      setQues('');
      setAns([]);
      setFeedback('');
      setCurrentQues(0);
      setCurrentAns('');
      
    }}>Reset</button>
    </div>
    }
    </div>
  );
}

export default App;
