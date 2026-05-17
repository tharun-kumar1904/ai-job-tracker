// ============================================================
// Extract Job Text — n8n Code Node
// Paste into the "Extract Job Text" Code node
//
// Input:  Raw HTML from HTTP Request (Scrape Job Page)
// Output: { jobTitle, rawText, domain, jobUrl, ... }
// ============================================================

const html = $input.item.json;
const upstream = $('Validate Input').item.json;

function stripHtml(h) {
  return String(h)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

const rawHtml = typeof html === 'string' ? html : JSON.stringify(html);

// Extract page title
const titleMatch = rawHtml.match(/<title[^>]*>([^<]+)<\/title>/i);
const pageTitle = titleMatch ? titleMatch[1].trim() : 'Unknown Position';

// Clean job title — remove site name suffixes
const jobTitle = pageTitle
  .replace(/\s*[\|\-–]\s*(LinkedIn|Indeed|Glassdoor|Naukri|Monster|Wellfound|AngelList|Internshala).*$/i, '')
  .replace(/\s*[\|\-–]\s*Jobs.*$/i, '')
  .trim();

// Try to find <meta name="description"> for a quick summary
const metaMatch = rawHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i);
const metaDesc = metaMatch ? metaMatch[1] : '';

const fullText = stripHtml(rawHtml);

// Smart truncation — keep the most relevant part
// Job descriptions often start in the middle of the page
// Take from 20% through the text to capture more job content
const startPos = Math.floor(fullText.length * 0.05);
const relevantText = fullText.substring(startPos, startPos + 6000);

return [{
  json: {
    jobUrl: upstream.jobUrl,
    yourName: upstream.yourName,
    domain: upstream.domain,
    submittedAt: upstream.submittedAt,
    jobTitle,
    metaDesc,
    rawText: relevantText,
    charCount: relevantText.length,
    estTokens: Math.round(relevantText.length / 4)
  }
}];
