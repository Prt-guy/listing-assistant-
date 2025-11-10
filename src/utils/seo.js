export function clampTitle(text) {
	const max = 150
	return text.length > max ? text.slice(0, max) : text
}

export function clampDescription(text) {
	const max = 3000
	return text.length > max ? text.slice(0, max) : text
}

export function makeSlug(text) {
	return (text || '')
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.trim()
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.slice(0, 80)
}

export function scoreSEO({ title, description, targetKeyword }) {
	const titleOk = title.length > 20 && title.length <= 150
	const descOk = description.length > 60 && description.length <= 3000

	const containsKeyword = targetKeyword
		? (title + ' ' + description).toLowerCase().includes(targetKeyword.toLowerCase())
		: true

	return {
		title: {
			ok: titleOk,
			message: titleOk ? 'Good length' : 'Aim for 20–150 characters',
		},
		description: {
			ok: descOk,
			message: descOk ? 'Good length' : 'Aim for 60–3000 characters',
		},
		keyword: {
			ok: containsKeyword,
			message: containsKeyword ? 'Keyword present' : 'Consider adding your target keyword',
		},
	}
}


