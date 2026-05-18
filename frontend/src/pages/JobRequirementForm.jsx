import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, Plus, X } from 'lucide-react';

const JobRequirementForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    requiredSkills: [],
    minExperience: '',
    jobDescription: ''
  });
  const [skillInput, setSkillInput] = useState('');

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData({
        ...formData,
        requiredSkills: [...formData.requiredSkills, skillInput.trim()]
      });
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      requiredSkills: formData.requiredSkills.filter(skill => skill !== skillToRemove)
    });
  };

  const handleSubmit = (e, useAi) => {
    e.preventDefault();
    if (formData.requiredSkills.length === 0) {
      alert('Please add at least one required skill.');
      return;
    }
    
    // Pass data to results page via state
    navigate('/results', { 
      state: { 
        jobData: formData,
        useAi 
      } 
    });
  };

  return (
    <div className="animate-fade-in">
      <h1 className="page-title">Find the Perfect Match</h1>
      <div className="card" style={{ maxWidth: '700px', margin: '0 auto' }}>
        <form>
          <div className="form-group">
            <label className="form-label">Required Skills</label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
              <input
                type="text"
                className="form-input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Type a skill and press Enter"
                onKeyPress={(e) => e.key === 'Enter' && handleAddSkill(e)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleAddSkill}>
                <Plus size={20} /> Add
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {formData.requiredSkills.map(skill => (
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
            <label className="form-label">Minimum Experience (Years)</label>
            <input
              type="number"
              className="form-input"
              value={formData.minExperience}
              onChange={(e) => setFormData({...formData, minExperience: Number(e.target.value)})}
              required
              min="0"
              step="0.5"
              placeholder="e.g. 3"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Description / Context (For AI Matching)</label>
            <textarea
              className="form-textarea"
              value={formData.jobDescription}
              onChange={(e) => setFormData({...formData, jobDescription: e.target.value})}
              placeholder="Describe the role, responsibilities, and team context to help AI find the best fit..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={(e) => handleSubmit(e, false)}
              style={{ flex: 1, minWidth: '200px' }}
            >
              <Search size={20} /> Basic Match Algorithm
            </button>
            <button 
              type="button" 
              className="btn btn-primary" 
              onClick={(e) => handleSubmit(e, true)}
              style={{ flex: 1, minWidth: '200px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)' }}
            >
              <Sparkles size={20} /> AI Smart Shortlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobRequirementForm;
