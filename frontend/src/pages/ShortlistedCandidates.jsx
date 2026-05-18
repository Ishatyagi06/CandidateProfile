import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

const ShortlistedCandidates = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { jobData, useAi } = location.state || {};

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!jobData) {
      navigate('/shortlist');
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = useAi ? '/ai/shortlist' : '/match';
        const response = await api.post(endpoint, jobData);
        setResults(response.data);
      } catch (err) {
        console.error('Matching error:', err);
        setError(err.response?.data?.error || 'Failed to generate shortlist. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [jobData, useAi, navigate]);

  const getScoreColor = (score) => {
    if (useAi) return 'var(--primary-color)';
    if (score >= 80) return 'var(--success-color)';
    if (score >= 50) return '#f59e0b';
    return 'var(--danger-color)';
  };

  return (
    <div className="animate-fade-in">
      <button
        onClick={() => navigate('/shortlist')}
        className="btn"
        style={{ padding: '0', color: 'var(--text-muted)', marginBottom: '1.5rem', background: 'transparent' }}
      >
        <ArrowLeft size={20} /> Back to Requirements
      </button>

      <h1 className="page-title">
        {useAi ? <><Sparkles style={{ color: '#ec4899' }} /> AI Shortlisted Candidates</> : 'Matching Results'}
      </h1>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '4rem' }}>
          <div className="loader" style={{ width: '60px', height: '60px', borderTopColor: useAi ? '#ec4899' : 'var(--primary-color)' }}></div>
          <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
            {useAi ? 'AI is analyzing candidate profiles...' : 'Calculating match scores...'}
          </p>
        </div>
      ) : error ? (
        <div className="card" style={{ textAlign: 'center', borderColor: 'var(--danger-color)' }}>
          <AlertCircle size={48} style={{ color: 'var(--danger-color)', marginBottom: '1rem' }} />
          <h3>Error Generating Shortlist</h3>
          <p style={{ color: 'var(--text-muted)' }}>{error}</p>
        </div>
      ) : results.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>No matching candidates found</h3>
          <p style={{ color: 'var(--text-muted)' }}>Try adjusting your requirements.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {results.map((candidate, index) => (
            <div key={candidate._id || index} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative', overflow: 'hidden' }}>
              {index === 0 && (
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'linear-gradient(135deg, #f59e0b, #ec4899)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Sparkles size={12} /> Top Match
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.5rem' }}>{candidate.name}</h2>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{candidate.experience} years experience • {candidate.email}</div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Match Score</div>
                  <div className="match-score" style={{ color: getScoreColor(useAi ? parseInt(candidate.aiMatchScore) : candidate.matchScore) }}>
                    {useAi ? candidate.aiMatchScore : `${candidate.matchScore}%`}
                  </div>
                </div>
              </div>

              {candidate.aiRecommendation ? (
                <div style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--primary-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', color: 'var(--primary-color)', marginBottom: '0.5rem' }}>
                    <Sparkles size={16} /> AI Insight
                  </div>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.6' }}>{candidate.aiRecommendation}</p>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Matched Skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {candidate.matchedSkills && candidate.matchedSkills.map(skill => (
                      <span key={skill} className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <CheckCircle2 size={12} /> {skill}
                      </span>
                    ))}
                    {candidate.matchedSkills?.length === 0 && <span style={{ color: 'var(--text-muted)' }}>No exact skill matches</span>}
                  </div>
                </div>
              )}

              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>All Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {candidate.skills?.map(skill => (
                    <span key={skill} className="badge" style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem' }}>{skill}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShortlistedCandidates;
