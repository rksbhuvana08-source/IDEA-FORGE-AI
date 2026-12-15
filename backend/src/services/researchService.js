import { env } from '../config/env.js';

const TIMEOUT_MS = 7000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'IdeaForgeAI/1.0 (mailto:research@ideaforge.ai)',
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function decodeInvertedAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (Array.isArray(positions)) {
      for (const pos of positions) {
        words[pos] = word;
      }
    }
  }
  return words.filter(Boolean).join(' ').slice(0, 600);
}

function stripTags(str = '') {
  return str.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function searchOpenAlex(query, limit = 5) {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(
    query
  )}&per-page=${limit}&select=id,title,publication_year,doi,primary_location,authorships,abstract_inverted_index`;
  const res = await fetchWithTimeout(url);
  const data = await res.json();
  const works = Array.isArray(data?.results) ? data.results : [];
  return works.map((w) => ({
    title: w.title || 'Untitled Work',
    authors: (w.authorships || [])
      .slice(0, 4)
      .map((a) => a.author?.display_name)
      .filter(Boolean),
    year: w.publication_year || null,
    doi: w.doi ? w.doi.replace('https://doi.org/', '') : null,
    url: w.primary_location?.landing_page_url || w.doi || w.id,
    abstract: decodeInvertedAbstract(w.abstract_inverted_index),
    source: 'OpenAlex',
    verified: true,
  }));
}

export async function searchArxiv(query, limit = 5) {
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(
    query
  )}&start=0&max_results=${limit}`;
  const res = await fetchWithTimeout(url);
  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  return entries.map((entry) => {
    const title = stripTags((entry.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const summary = stripTags((entry.match(/<summary>([\s\S]*?)<\/summary>/) || [])[1] || '');
    const idUrl = ((entry.match(/<id>([\s\S]*?)<\/id>/) || [])[1] || '').trim();
    const published = ((entry.match(/<published>([\s\S]*?)<\/published>/) || [])[1] || '').slice(0, 4);
    const authorMatches = [...entry.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>\s*<\/author>/g)];
    const authors = authorMatches.slice(0, 4).map((m) => stripTags(m[1]));
    return {
      title: title || 'arXiv Preprint',
      authors,
      year: published ? Number(published) : null,
      doi: null,
      url: idUrl,
      abstract: summary.slice(0, 600),
      source: 'arXiv',
      verified: true,
    };
  });
}

export async function searchCrossRef(query, limit = 5) {
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=${limit}`;
  const res = await fetchWithTimeout(url);
  const data = await res.json();
  const items = Array.isArray(data?.message?.items) ? data.message.items : [];
  return items.map((item) => {
    const authors = (item.author || [])
      .slice(0, 4)
      .map((a) => [a.given, a.family].filter(Boolean).join(' '))
      .filter(Boolean);
    const year =
      item.published?.['date-parts']?.[0]?.[0] ||
      item['published-print']?.['date-parts']?.[0]?.[0] ||
      null;
    return {
      title: Array.isArray(item.title) ? item.title[0] : item.title || 'Untitled Work',
      authors,
      year,
      doi: item.DOI || null,
      url: item.URL || (item.DOI ? `https://doi.org/${item.DOI}` : null),
      abstract: stripTags(item.abstract || '').slice(0, 500),
      source: 'CrossRef',
      verified: true,
    };
  });
}

export async function searchWikipedia(query, limit = 5) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&format=json&srlimit=${limit}`;
  const res = await fetchWithTimeout(url);
  const data = await res.json();
  const hits = Array.isArray(data?.query?.search) ? data.query.search : [];
  return hits.map((h) => ({
    title: h.title,
    snippet: stripTags(h.snippet || ''),
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, '_'))}`,
    source: 'Wikipedia',
    verified: true,
  }));
}

export async function searchAcademicLiterature(query) {
  const settled = await Promise.allSettled([
    searchOpenAlex(query, 4),
    searchArxiv(query, 4),
    searchCrossRef(query, 4),
  ]);

  const results = [];
  const errors = [];
  const sourcesQueried = ['OpenAlex', 'arXiv', 'CrossRef'];

  settled.forEach((outcome, idx) => {
    if (outcome.status === 'fulfilled') {
      results.push(...outcome.value);
    } else {
      errors.push(`${sourcesQueried[idx]} unavailable: ${outcome.reason?.message || 'network error'}`);
    }
  });

  // Deduplicate by normalized title
  const seen = new Set();
  const deduped = [];
  for (const r of results) {
    const key = (r.title || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
    if (key && !seen.has(key)) {
      seen.add(key);
      deduped.push(r);
    }
  }

  return {
    verifiedSourcesAvailable: deduped.length > 0,
    sourcesQueried,
    results: deduped.slice(0, 10),
    errors,
  };
}

export async function searchSerperWeb(query, limit = 4) {
  if (!env.serperApiKey) return [];
  const res = await fetchWithTimeout('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': env.serperApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: query, num: limit }),
  });
  const data = await res.json();
  const organic = Array.isArray(data?.organic) ? data.organic : [];
  return organic.slice(0, limit).map((item) => ({
    title: item.title || 'Web Result',
    snippet: item.snippet || '',
    url: item.link || null,
    source: 'Web Search (Serper)',
    verified: true,
  }));
}

export async function searchExistingSolutions(query) {
  const [wikiOutcome, academicOutcome, serperOutcome] = await Promise.allSettled([
    searchWikipedia(query, 4),
    searchAcademicLiterature(query),
    searchSerperWeb(query, 4),
  ]);

  const wikiConcepts = wikiOutcome.status === 'fulfilled' ? wikiOutcome.value : [];
  const webConcepts = serperOutcome.status === 'fulfilled' ? serperOutcome.value : [];
  const concepts = [...webConcepts, ...wikiConcepts];
  const papers = academicOutcome.status === 'fulfilled' ? academicOutcome.value.results : [];
  const errors = [];
  if (wikiOutcome.status === 'rejected') {
    errors.push(`Wikipedia unavailable: ${wikiOutcome.reason?.message || 'network error'}`);
  }
  if (serperOutcome.status === 'rejected') {
    errors.push(`Web search unavailable: ${serperOutcome.reason?.message || 'network error'}`);
  }
  if (academicOutcome.status === 'fulfilled' && academicOutcome.value.errors.length) {
    errors.push(...academicOutcome.value.errors);
  }

  return {
    verifiedSourcesAvailable: concepts.length > 0 || papers.length > 0,
    concepts,
    papers: papers.slice(0, 5),
    errors,
  };
}
