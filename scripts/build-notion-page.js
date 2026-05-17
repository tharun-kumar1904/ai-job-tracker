// ============================================================
// Notion Page Builder — Reference Script
// This shows the data structure used to create a Notion page.
// The actual API call happens inside the n8n Notion node,
// but this file serves as documentation + a template
// if you ever want to call the Notion API directly via HTTP.
// ============================================================

// ---- Notion Database Properties ----
// Set these up in your Notion database before connecting n8n.
// Go to your database → click a column header → edit type.
//
// Column Name          | Notion Type
// ---------------------|------------
// Name (auto)          | Title
// Company              | Text
// Job URL              | URL
// Fit Score            | Number
// Fit Label            | Select  (options: Strong Fit, Good Fit, Partial Fit, Weak Fit)
// Recommendation       | Select  (options: Apply now, Worth applying, Apply if no better options, Skip)
// Location             | Text
// Status               | Select  (options: Not Applied, Applied, Interview, Offer, Rejected, Withdrawn)
// Date Added           | Date
// Salary Range         | Text
// Experience Required  | Text
// Top Skills           | Text
// Skill Gaps           | Text
// Keywords             | Text

// ---- Example direct API call (if not using n8n Notion node) ----
// Replace NOTION_API_KEY and DATABASE_ID with your values.

const buildNotionPayload = (data) => ({
  parent: { database_id: 'YOUR_DATABASE_ID' },
  icon: {
    type: 'emoji',
    emoji: data.fit_score >= 80 ? '🟢' : data.fit_score >= 60 ? '🟡' : '🔴'
  },
  properties: {
    Name: {
      title: [{ text: { content: `${data.job_title} @ ${data.company_name}` } }]
    },
    Company: {
      rich_text: [{ text: { content: data.company_name } }]
    },
    'Job URL': {
      url: data.jobUrl
    },
    'Fit Score': {
      number: data.fit_score
    },
    'Fit Label': {
      select: { name: data.fit_label }
    },
    Recommendation: {
      select: { name: data.apply_recommendation }
    },
    Location: {
      rich_text: [{ text: { content: data.location } }]
    },
    Status: {
      select: { name: 'Not Applied' }
    },
    'Date Added': {
      date: { start: data.submittedAt }
    },
    'Salary Range': {
      rich_text: [{ text: { content: data.salary_range } }]
    },
    'Experience Required': {
      rich_text: [{ text: { content: data.experience_required } }]
    },
    'Top Skills': {
      rich_text: [{ text: { content: data.skillsStr } }]
    },
    'Skill Gaps': {
      rich_text: [{ text: { content: data.gapsStr } }]
    },
    Keywords: {
      rich_text: [{ text: { content: data.keywordsStr } }]
    }
  },
  children: [
    {
      object: 'block',
      type: 'heading_2',
      heading_2: { rich_text: [{ text: { content: 'AI Analysis' } }] }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: { rich_text: [{ text: { content: data.one_line_summary } }] }
    },
    {
      object: 'block',
      type: 'heading_3',
      heading_3: { rich_text: [{ text: { content: '✅ Why You Fit' } }] }
    },
    ...(data.why_good_fit || []).map(item => ({
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: { rich_text: [{ text: { content: item } }] }
    })),
    {
      object: 'block',
      type: 'heading_3',
      heading_3: { rich_text: [{ text: { content: '⚠️ Skill Gaps' } }] }
    },
    ...(data.skill_gaps || []).map(item => ({
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: { rich_text: [{ text: { content: item } }] }
    })),
    {
      object: 'block',
      type: 'heading_3',
      heading_3: { rich_text: [{ text: { content: '🔑 Keywords to Use' } }] }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: { rich_text: [{ text: { content: data.keywordsStr } }] }
    },
    {
      object: 'block',
      type: 'heading_3',
      heading_3: { rich_text: [{ text: { content: '✍️ Cover Letter Opening (AI Draft)' } }] }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ text: { content: data.coverLetterOpener || 'Not generated.' } }]
      }
    }
  ]
});

module.exports = { buildNotionPayload };
