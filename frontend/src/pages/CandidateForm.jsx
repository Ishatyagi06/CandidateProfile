import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Plus, X } from 'lucide-react';
import api from '../api/axios';

const CandidateForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    skills: [],
    experience: '',
    bio: ''
  });
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.skills.length === 0) {
      setMessage('Please add at least one skill.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await api.post('/candidates', formData);
      setMessage('Candidate added successfully!');
      setTimeout(() => navigate('/candidates'), 1500);
    } catch (error) {
      console.error('Error adding candidate:', error);
      setMessage('Failed to add candidate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h1 className="page-title">Add Candidate Profile</h1>
      <div className="card" style={{ maxWidth: '700px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              placeholder="e.g. Rahul Sharma"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              placeholder="e.g. rahul@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Skills</label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <input
                type="text"
                className="form-input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Type a skill and press Enter or Add"
                onKeyPress={(e) => e.key === 'Enter' && handleAddSkill(e)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleAddSkill}>
                <Plus size={20} /> Add
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {formData.skills.map(skill => (
                <div key={skill} className="badge">
                  {skill}
                  <button type="button" onClick={() => handleRemoveSkill(skill)} style={{ marginLeft: '8px', color: 'inherit', display: 'inline-flex', alignItems: 'center' }}>
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Years of Experience</label>
            <input
              type="number"
              className="form-input"
              value={formData.experience}
              onChange={(e) => setFormData({...formData, experience: Number(e.target.value)})}
              required
              min="0"
              step="0.5"
              placeholder="e.g. 2"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Bio / Projects</label>
            <textarea
              className="form-textarea"
              value={formData.bio}
              onChange={(e) => setFormData({...formData, bio: e.target.value})}
              placeholder="Brief overview of candidate's experience, projects, or achievements..."
            />
          </div>

          {message && (
            <div style={{ margin: '15px 0', padding: '10px', borderRadius: '4px', backgroundColor: message.includes('success') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: message.includes('success') ? 'var(--success-color)' : 'var(--danger-color)' }}>
              {message}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="loader"></span> : <><Save size={20} /> Save Candidate</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateForm;
