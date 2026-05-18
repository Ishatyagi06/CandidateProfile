import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import CandidateForm from './pages/CandidateForm';
import CandidateList from './pages/CandidateList';
import JobRequirementForm from './pages/JobRequirementForm';
import ShortlistedCandidates from './pages/ShortlistedCandidates';
import './index.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<CandidateForm />} />
            <Route path="/candidates" element={<CandidateList />} />
            <Route path="/shortlist" element={<JobRequirementForm />} />
            <Route path="/results" element={<ShortlistedCandidates />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
