import { useRef, useState } from 'react'
import { generateSimpleListing } from './services/gemini'

function App() {
	const [step, setStep] = useState('upload') // 'upload' | 'content'
	const [image, setImage] = useState(null)
	const [preview, setPreview] = useState('')
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')
	const [company, setCompany] = useState('')
	const [title, setTitle] = useState('')
	const [description, setDescription] = useState('')
	const [bullets, setBullets] = useState([])
	const fileRef = useRef(null)

	function copyText(text) {
		if (!text) return
		navigator.clipboard?.writeText(text).catch((err) => console.error('Copy failed', err))
	}

	function openPicker() {
		fileRef.current?.click()
	}

	function onPickFile(e) {
		const file = e.target.files?.[0]
		if (!file) return
		if (!file.type.startsWith('image/')) {
			setError('Please select an image file.')
			return
		}
		setError('')
		setImage(file)
		setPreview(URL.createObjectURL(file))
	}

	function onDrop(e) {
		e.preventDefault()
		const file = e.dataTransfer?.files?.[0]
		if (!file) return
		if (!file.type.startsWith('image/')) {
			setError('Please drop an image file.')
			return
		}
		setError('')
		setImage(file)
		setPreview(URL.createObjectURL(file))
	}

	async function onGenerate() {
		if (!image) {
			setError('Choose an image first.')
			return
		}
		if (!company.trim()) {
			setError('Enter the company name.')
			return
		}
		setError('')
		setLoading(true)
		try {
			// Single pass: Gemini will create keywords and append them after a pipe.
			const res = await generateSimpleListing(image)
			const brand = company.trim().toUpperCase()
			const baseTitle = res.title || ''
			const finalTitle = brand ? `${brand} ${baseTitle}` : baseTitle
			setTitle(finalTitle)
			setDescription(res.description || '')
			setBullets(Array.isArray(res.bullets) ? res.bullets : [])
			setStep('content')
		} catch (e) {
			console.error(e)
			setError(e?.message || 'Failed to generate content.')
		} finally {
			setLoading(false)
		}
	}

	function clearAll(goUpload = false) {
		setImage(null)
		setPreview('')
		setTitle('')
		setDescription('')
		setBullets([])
		if (fileRef.current) fileRef.current.value = ''
		if (goUpload) setStep('upload')
	}

	return (
		<div className={`${step === 'upload' ? 'min-h-screen flex items-center justify-center' : 'min-h-screen'} bg-neutral-900 text-neutral-100`}>
			<div className="w-full">
				<div className="max-w-6xl mx-auto px-4 py-6">
					
					{step === 'upload' && (
						<div className="max-w-xl mx-auto">
							<div
								className="rounded-xl border border-neutral-700 bg-neutral-800 p-4"
							>
								<label className="block text-sm font-medium mb-1">Company</label>
								<select
									className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 mb-4 outline-none focus:border-indigo-500 text-sm"
									value={company}
									onChange={(e) => setCompany(e.target.value)}
								>
									<option value="">Select a company</option>
									<option value="KIVASO">KIVASO</option>
									<option value="QUEENSLEY">QUEENSLEY</option>
									<option value="UNIVERSAL JEWELS">UNIVERSAL JEWELS</option>
									<option value="VENTINO">VENTINO</option>
									<option value="STORLA">STORLA</option>
									<option value="DAZLON">DAZLON</option>
									<option value="TENEX">TENEX</option>
								</select>
								{/* Keyword suggestions are now automatic (no inputs needed) */}
								<div
									className="w-full h-64 rounded-lg border-2 border-dashed border-neutral-700 bg-neutral-900 flex items-center justify-center cursor-pointer hover:border-indigo-500 transition-colors"
									onClick={openPicker}
									onDragOver={(e) => e.preventDefault()}
									onDrop={onDrop}
								>
									{preview ? (
										<img className="w-full h-full object-cover rounded-lg" src={preview} alt="preview" />
									) : (
										<p className="text-neutral-400">Choose or drop a product image</p>
									)}
								</div>
								<input className="hidden" type="file" accept="image/*" ref={fileRef} onChange={onPickFile} />
								<div className="flex gap-2 justify-center mt-4">
									<button onClick={openPicker} className="px-4 py-2 rounded-lg border border-neutral-700 text-neutral-200 hover:bg-neutral-700">
										Choose Image
									</button>
									<button
										onClick={onGenerate}
										disabled={loading || !image || !company.trim()}
										className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
									>
										{loading ? 'Generating…' : 'Generate'}
									</button>
									{image && (
										<button className="px-4 py-2 rounded-lg border border-neutral-700 text-neutral-200 hover:bg-neutral-700" onClick={() => clearAll(false)}>
											Clear
										</button>
									)}
								</div>
								{error && <div className="text-red-400 mt-2 text-sm text-center">{error}</div>}
							</div>
						</div>
					)}

					{step === 'content' && (
						<div className="max-w-5xl mx-auto rounded-xl border border-neutral-700 bg-neutral-800 p-4">
							<div className="flex items-center justify-between gap-2 mb-4">
								<button className="px-3 py-2 rounded-lg border border-neutral-700 text-neutral-200 hover:bg-neutral-700 text-xs" onClick={() => setStep('upload')}>Back</button>
								<button className="px-3 py-2 rounded-lg border border-neutral-700 text-neutral-200 hover:bg-neutral-700 text-xs" onClick={() => clearAll(true)}>New Image</button>
							</div>

							<div className="flex items-start justify-between gap-3 border border-neutral-700 rounded-lg px-3 py-2 bg-neutral-900">
								<div className="text-sm font-semibold text-neutral-100 leading-snug">
									{title || 'Generated title will appear here'}
								</div>
								<button
									type="button"
									onClick={() => copyText(title)}
									className="text-xs px-2 py-1 rounded-md border border-neutral-700 text-neutral-200 hover:bg-neutral-700"
									title="Copy title"
								>
									📋
								</button>
							</div>

							<div className="mt-4">
								<div className="flex items-center justify-between gap-2 mb-1">
									<span className="text-xs uppercase tracking-wide text-neutral-400">Description</span>
									<button
										type="button"
										onClick={() => copyText(description)}
										className="text-xs px-2 py-1 rounded-md border border-neutral-700 text-neutral-200 hover:bg-neutral-700"
										title="Copy description"
									>
										Copy
									</button>
								</div>
								<textarea
									className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm leading-relaxed outline-none focus:border-indigo-500"
									rows={6}
									value={description}
									onChange={(e) => setDescription(e.target.value)}
									placeholder="Generated description will appear here"
								/>
							</div>

							<div className="mt-4">
								<div className="text-xs uppercase tracking-wide text-neutral-400 mb-2">Bullet Points</div>
								<ul className="space-y-2">
									{(bullets.length ? bullets : ['Bullet points will show here']).map((bullet, idx) => (
										<li key={idx} className="flex items-start gap-2">
											<textarea
												className="flex-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm leading-snug outline-none focus:border-indigo-500"
												rows={2}
												value={bullet}
												onChange={(e) => {
													const next = [...bullets]
													next[idx] = e.target.value
													setBullets(next)
												}}
											/>
											<button
												type="button"
												onClick={() => copyText(bullet)}
												className="text-xs px-2 py-1 rounded-md border border-neutral-700 text-neutral-200 hover:bg-neutral-700 h-fit"
												title="Copy bullet"
											>
												Copy
											</button>
										</li>
									))}
								</ul>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	)
}

export default App
