const express = require('express');
const axios = require('axios');
const router = express.Router();
const Candidate = require('../models/Candidate');

// POST /api/candidates - Add a candidate
router.post('/candidates', async (req, res) => {
  try {
    const { name, email, skills, experience, bio } = req.body;
    
    // Simple validation
    if (!name || !email || !skills || !experience) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const candidate = new Candidate({
      name,
      email,
      skills,
      experience,
      bio: bio || ''
    });

    await candidate.save();
    res.status(201).json(candidate);
  } catch (error) {
    console.error('Error adding candidate:', error);
    res.status(500).json({ error: 'Server error adding candidate' });
  }
});

// GET /api/candidates - Get all candidates
router.get('/candidates', async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.json(candidates);
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: 'Server error fetching candidates' });
  }
});

// POST /api/match - Basic Logic Matching
router.post('/match', async (req, res) => {
  try {
    const { requiredSkills, minExperience } = req.body;

    if (!requiredSkills || !Array.isArray(requiredSkills)) {
      return res.status(400).json({ error: 'requiredSkills array is required' });
    }

    const candidates = await Candidate.find({
      experience: { $gte: minExperience || 0 }
    });

    // Basic skill matching logic
    const matchedCandidates = candidates.map(candidate => {
      // Lowercase for case-insensitive matching
      const candidateSkills = candidate.skills.map(s => s.toLowerCase());
      const jobSkills = requiredSkills.map(s => s.toLowerCase());

      const matchedSkills = candidateSkills.filter(skill => jobSkills.includes(skill));
      
      const score = jobSkills.length > 0 
        ? Math.round((matchedSkills.length / jobSkills.length) * 100) 
        : 0;

      // To avoid mutation of Mongoose document, convert to plain object
      return {
        ...candidate.toObject(),
        matchScore: score,
        matchedSkills
      };
    }).sort((a, b) => b.matchScore - a.matchScore); // Sort highest score first

    res.json(matchedCandidates);
  } catch (error) {
    console.error('Error in basic match:', error);
    res.status(500).json({ error: 'Server error in basic match' });
  }
});

// POST /api/ai/shortlist - AI-Based Candidate Suggestion via OpenRouter
router.post('/ai/shortlist', async (req, res) => {
  try {
    const { requiredSkills, minExperience, jobDescription } = req.body;

    if (!requiredSkills) {
      return res.status(400).json({ error: 'Required skills are needed' });
    }

    const candidates = await Candidate.find();
    
    // Formatting candidates for the prompt
    const candidatesStr = candidates.map((c, index) => 
      `${index + 1}. ${c.name} - Skills: ${c.skills.join(', ')} - Experience: ${c.experience} years - Bio/Projects: ${c.bio}`
    ).join('\n');

    const prompt = `
Job Requirements:
Skills: ${requiredSkills.join(', ')}
Minimum Experience: ${minExperience || 0} years
Job Description: ${jobDescription || 'N/A'}

Candidates:
${candidatesStr}

Based on the job requirements, please analyze the candidates and return a ranked list of the best-fit candidates. 
For each candidate in your ranked list, provide their Name, a Match Score (percentage), and a brief 1-2 sentence explanation of why they are suitable.
Format the output as a clean JSON array of objects with the keys: "name", "matchScore", "reason". Only return the JSON array, no markdown formatting like \`\`\`json.
    `;

    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    if (!openRouterApiKey) {
       return res.status(500).json({ error: 'OpenRouter API Key not configured' });
    }

    const response = await axios.post("https://openrouter.ai/api/v1/chat/completions", {
      model: "openai/gpt-3.5-turbo", // Using a standard available model on OpenRouter, could be adjusted to mistral or anthropic
      messages: [
        { role: "system", content: "You are an expert technical recruiter and AI assistant. Always reply ONLY with valid JSON." },
        { role: "user", content: prompt }
      ]
    }, {
      headers: {
        "Authorization": `Bearer ${openRouterApiKey}`,
        "Content-Type": "application/json"
      }
    });

    let aiResultText = response.data.choices[0].message.content;
    
    // Clean up potential markdown formatting if the AI still included it
    aiResultText = aiResultText.replace(/```json/g, '').replace(/```/g, '').trim();

    // Extract just the JSON array if the AI included extra conversational text
    let jsonArrayText = aiResultText;
    const startIndex = aiResultText.indexOf('[');
    const endIndex = aiResultText.lastIndexOf(']');
    
    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
      jsonArrayText = aiResultText.substring(startIndex, endIndex + 1);
    }

    try {
      const aiRankedCandidates = JSON.parse(jsonArrayText);
      
      // Merge AI results with full candidate details from database
      const finalResults = aiRankedCandidates.map(aiCandidate => {
        const dbCandidate = candidates.find(c => c.name === aiCandidate.name);
        return {
          ...dbCandidate?.toObject(),
          aiMatchScore: aiCandidate.matchScore,
          aiRecommendation: aiCandidate.reason,
          aiRanked: true
        };
      }).filter(c => c.name); // Filter out any hallucinated names

      res.json(finalResults);
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResultText, parseError);
      res.status(500).json({ error: 'Failed to parse AI response', rawAiResponse: aiResultText });
    }

  } catch (error) {
    console.error('Error in AI shortlist:', error.response?.data || error.message);
    res.status(500).json({ error: 'Server error in AI shortlisting' });
  }
});

module.exports = router;
