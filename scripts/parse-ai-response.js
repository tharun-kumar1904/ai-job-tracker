// ============================================================
// Parse AI Response — n8n Code Node
// Paste into the "Parse Analysis" Code node
//
// Input:  OpenAI node output
// Output: Clean merged object with all job + AI fields
// ============================================================

const openAiOutput = $input.item.json;
const upstream = $('Extract Job Text').item.json;

// Get raw text from OpenAI
const raw = openAiOutput.choices?.[0]?.message?.content || '{}';

// Strip code fences just in case
const cleaned = raw
  .replace(/```json\n?/gi, '')
  .replace(/```\n?/g, '')
  .trim();

let analysis;
try {
  analysis = JSON.parse(cleaned);
} catch (e) {
  // Fallback if parsing fails
  analysis = {
    company_name: upstream.domain || 'Unknown',
    job_title: upstream.jobTitle || 'Unknown',
    job_type: 'Unknown',
    location: 'Unknown',
    experience_required: 'Unknown',
    salary_range: 'Not mentioned',
    top_skills_required: [],
    fit_score: 0,
    fit_label: 'Unknown',
    why_good_fit: ['Analysis failed — review manually'],
    skill_gaps: [],
    keywords_to_use: [],
    apply_recommendation: 'Manual review needed',
    one_line_summary: 'GPT analysis could not be parsed'
  };
}

// Normalize score to 0-100
const score = Math.min(100, Math.max(0, parseInt(analysis.fit_score) || 0));

// Score emoji
let scoreEmoji = '🔴';
if (score >= 80) scoreEmoji = '🟢';
else if (score >= 60) scoreEmoji = '🟡';
else if (score >= 40) scoreEmoji = '🟠';

// Fit label if missing
let fitLabel = analysis.fit_label;
if (!fitLabel) {
  if (score >= 80) fitLabel = 'Strong Fit';
  else if (score >= 60) fitLabel = 'Good Fit';
  else if (score >= 40) fitLabel = 'Partial Fit';
  else fitLabel = 'Weak Fit';
}

// Convert arrays to comma-separated strings for Google Sheets
const skillsStr   = (analysis.top_skills_required || []).join(', ');
const gapsStr     = (analysis.skill_gaps || []).join(', ');
const keywordsStr = (analysis.keywords_to_use || []).join(', ');
const goodFitStr  = (analysis.why_good_fit || []).join('; ');

return [{
  json: {
    // Upstream metadata
    jobUrl:      upstream.jobUrl,
    domain:      upstream.domain,
    yourName:    upstream.yourName,
    submittedAt: upstream.submittedAt,
    // AI analysis — normalized
    company_name:         analysis.company_name || upstream.domain,
    job_title:            analysis.job_title    || upstream.jobTitle,
    job_type:             analysis.job_type     || 'Unknown',
    location:             analysis.location     || 'Unknown',
    experience_required:  analysis.experience_required || 'Unknown',
    salary_range:         analysis.salary_range || 'Not mentioned',
    fit_score:            score,
    fit_label:            fitLabel,
    apply_recommendation: analysis.apply_recommendation || 'Review manually',
    one_line_summary:     analysis.one_line_summary || '',
    // Arrays (original)
    top_skills_required: analysis.top_skills_required || [],
    skill_gaps:          analysis.skill_gaps          || [],
    keywords_to_use:     analysis.keywords_to_use     || [],
    why_good_fit:        analysis.why_good_fit         || [],
    // Strings for Sheets
    skillsStr,
    gapsStr,
    keywordsStr,
    goodFitStr,
    // Display
    scoreEmoji,
    processedAt: new Date().toISOString()
  }
}];
