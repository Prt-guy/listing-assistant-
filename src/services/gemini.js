import { GoogleGenerativeAI } from "@google/generative-ai"

const API_KEY = "AIzaSyCH0xQpj-oaXM8CuDYfHrGes0G6FQGBxlc"
const MODEL_ID = "gemini-2.5-flash"

function fileToGenerativePart(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = () => {
			const base64 = reader.result.split(",")[1]
			resolve({
				inlineData: {
					data: base64,
					mimeType: file.type,
				},
			})
		}
		reader.onerror = reject
		reader.readAsDataURL(file)
	})
}

// Optional: pass { keywords: string[] } to guide SEO phrasing
export async function generateSimpleListing(imageFile, opts = {}) {
	const genAI = new GoogleGenerativeAI(API_KEY)
	const model = genAI.getGenerativeModel({ model: MODEL_ID })
	const imagePart = await fileToGenerativePart(imageFile)
	const keywordLine = Array.isArray(opts.keywords) && opts.keywords.length
		? `\nPrefer these keywords naturally (no stuffing): ${opts.keywords.slice(0, 12).join(', ')}\n`
		: '\nGenerate 3-5 short SEO keywords relevant to the product and use them as guidance.\n'
	const prompt = `
Analyze this product image and return JSON only with keys:
- title: concise, <=150 chars
- description: clear paragraph, <=1000 chars
- bullets: array of 5 concise bullet points (strings), each <=250 chars
Do not add any commentary. JSON only.
${keywordLine}
Append a pipe-delimited phrase at the END of the title after a ' | ' character that naturally combines 2-4 SEO keywords (generated or provided). Example: "Main Product Title | party wear, gifting & daily wear".
Example:
{ "title": "...", "description": "...", "bullets": ["...","...","...","...","..."] }
`

	const result = await model.generateContent([
		{ text: prompt },
		imagePart,
	])

	const text = result.response.text()
	try {
		const cleaned = text.replace(/```json|```/g, "").trim()
		const data = JSON.parse(cleaned)
		return {
			title: data?.title || "",
			description: data?.description || "",
			bullets: Array.isArray(data?.bullets) ? data.bullets : [],
		}
	} catch {
		return { title: "", description: "", bullets: [] }
	}
}


