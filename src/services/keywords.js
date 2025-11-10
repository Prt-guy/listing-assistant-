// SerpAPI Google Autocomplete helper
// Docs: https://serpapi.com/google-autocomplete-api
//
// Usage:
//   const kws = await fetchSerpSuggestions({ serpApiKey: 'YOUR_SERPAPI_KEY', q: 'wireless earbuds' })
//   -> returns array of strings (suggested keywords)
//
export async function fetchSerpSuggestions({ serpApiKey, q, gl = 'us', hl = 'en' }) {
	if (!serpApiKey) throw new Error('SerpAPI key is required')
	if (!q) return []
	const params = new URLSearchParams({
		engine: 'google_autocomplete',
		q,
		gl,
		hl,
		api_key: serpApiKey,
	})
	// Use Vite dev proxy to avoid CORS during development
	const isBrowser = typeof window !== 'undefined'
	const base = isBrowser ? '/serpapi/search.json' : 'https://serpapi.com/search.json'
	const url = `${base}?${params.toString()}`
	const res = await fetch(url)
	if (!res.ok) {
		throw new Error(`SerpAPI error: ${res.status}`)
	}
	const data = await res.json()
	// The response includes an array `suggestions` with objects that have "value"
	const suggestions = Array.isArray(data?.suggestions) ? data.suggestions : []
	const values = suggestions
		.map(s => (typeof s?.value === 'string' ? s.value.trim() : ''))
		.filter(Boolean)
	// De-duplicate and cap
	return Array.from(new Set(values)).slice(0, 12)
}


