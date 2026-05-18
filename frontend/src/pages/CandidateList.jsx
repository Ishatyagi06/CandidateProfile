import { useState, useEffect } from 'react';
import { User, Briefcase, Mail } from 'lucide-react';
import api from '../api/axios';

const CandidateList = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const response = await api.get('/candidates');
        setCandidates(response.data);
      } catch (error) {
        console.error('Error fetching candidates:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCandidates();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
        <div className="loader" style={{ width: '40px', height: '40px' }}></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <h1 className="page-title">Candidate Directory</h1>
      {candidates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <User size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3>No candidates found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Add some candidates to get started.</p>
        </div>
      ) : (
        <div className="candidates-grid">
          {candidates.map(candidate => (
            <div key={candidate._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--surface-color-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                  {candidate.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0 }}>{candidate.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <Mail size={14} /> {candidate.email}
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)', marginBottom: '1rem', gap: '0.5rem' }}>
                <Briefcase size={16} /> <span>{candidate.experience} years experience</span>
              </div>

              <div style={{ marginBottom: '1rem', flex: 1 }}>
                <div style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {candidate.skills.slice(0, 5).map(skill => (
                    <span key={skill} className="badge" style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem' }}>
                      {skill}
                    </span>
                  ))}
                  {candidate.skills.length > 5 && (
                    <span className="badge" style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', backgroundColor: 'var(--surface-color-light)', borderColor: 'var(--surface-color-light)', color: 'var(--text-muted)' }}>
                      +{candidate.skills.length - 5} more
                    </span>
                  )}
                </div>
              </div>

              {candidate.bio && (
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: 'auto' }}>
                  <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {candidate.bio}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateList;
