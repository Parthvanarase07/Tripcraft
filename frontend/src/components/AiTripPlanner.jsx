import { authFetch } from '../lib/api'
import './AiTripPlanner.css'
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { useEffect, useState } from 'react'
import {
  Sparkles,
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  LoaderCircle,
  WandSparkles,
  Save,
  History,
  Trash2,
  Eye,
  CheckCircle2,
} from 'lucide-react'

const API_URL = '/api/ai/itinerary'
const SAVED_API_URL = '/api/itineraries'

const today = new Date().toLocaleDateString('en-CA')

const initialForm = {
  destination: '',
  startDate: '',
  endDate: '',
  travelers: 2,
  budget: '',
  interests: 'Sightseeing, local food, nature',
}

async function getSavedItineraries() {
  const response = await authFetch(SAVED_API_URL)
  if (!response.ok) throw new Error('Could not load saved itineraries.')
  return response.json()
}

async function saveItinerary(data) {
  const response = await authFetch(SAVED_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || 'Could not save itinerary.')
  }

  return response.json()
}

async function deleteSavedItinerary(id) {
  const response = await authFetch(`${SAVED_API_URL}/${id}`, {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('Could not delete saved itinerary.')
  }
}

function formatDate(date) {
  if (!date) return 'Not selected'

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function AiTripPlanner() {
  const [form, setForm] = useState(initialForm)
  const [itinerary, setItinerary] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [savedItineraries, setSavedItineraries] = useState([])
  const [isLoadingSaved, setIsLoadingSaved] = useState(true)
  const [error, setError] = useState('')
  const [historyError, setHistoryError] = useState('')
  const [success, setSuccess] = useState('')
  const [currentSavedId, setCurrentSavedId] = useState(null)
  const [displaySettings, setDisplaySettings] = useState({
    font: 'Inter',
    fontSize: 'medium',
    layout: 'cards',
    accent: 'emerald',
  })

  function updateDisplaySetting(event) {
    const { name, value } = event.target

    setDisplaySettings((current) => ({
      ...current,
      [name]: value,
    }))
    }

  async function refreshSavedItineraries() {
    const data = await getSavedItineraries()
    setSavedItineraries(data)
  }

  useEffect(() => {
    async function loadSaved() {
      try {
        setHistoryError('')
        await refreshSavedItineraries()
      } catch (err) {
        setHistoryError(err.message || 'Could not load saved itineraries.')
      } finally {
        setIsLoadingSaved(false)
      }
    }

    loadSaved()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleGenerate(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setItinerary('')
    setCurrentSavedId(null)

    if (form.endDate < form.startDate) {
      setError('Return date must be on or after the start date.')
      return
    }

    try {
      setIsGenerating(true)

      const response = await authFetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: form.destination.trim(),
          startDate: form.startDate,
          endDate: form.endDate,
          travelers: Number(form.travelers),
          budget: Number(form.budget),
          interests: form.interests.trim(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          errorData.message || 'Could not generate your itinerary.',
        )
      }

      const data = await response.json()

      if (!data.itinerary) {
        throw new Error('The AI returned an empty itinerary.')
      }

      setItinerary(data.itinerary)
    } catch (err) {
      setError(err.message || 'Could not connect to TripCraft.')
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleSave() {
    if (!itinerary) return

    setError('')
    setSuccess('')

    try {
      setIsSaving(true)

      const saved = await saveItinerary({
        destination: form.destination.trim(),
        startDate: form.startDate,
        endDate: form.endDate,
        travelers: Number(form.travelers),
        budget: Number(form.budget),
        interests: form.interests.trim(),
        itinerary,
      })

      setSavedItineraries((current) => [
        saved,
        ...current.filter((item) => item.id !== saved.id),
      ])
      setCurrentSavedId(saved.id)
      setSuccess('Your itinerary has been saved successfully!')
    } catch (err) {
      setError(err.message || 'Could not save itinerary.')
    } finally {
      setIsSaving(false)
    }
  }

  function handleOpenSaved(item) {
    setForm({
      destination: item.destination || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      travelers: item.travelers || 1,
      budget: item.budget ?? '',
      interests: item.interests || '',
    })

    setItinerary(item.itinerary || '')
    setCurrentSavedId(item.id)
    setError('')
    setSuccess(`Opened saved itinerary for ${item.destination}.`)

    document.getElementById('ai-planner')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  async function handleDeleteSaved(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this saved itinerary?',
    )

    if (!confirmed) return

    try {
      setHistoryError('')
      await deleteSavedItinerary(id)

      setSavedItineraries((current) =>
        current.filter((item) => item.id !== id),
      )

      if (currentSavedId === id) {
        setCurrentSavedId(null)
      }
    } catch (err) {
      setHistoryError(err.message || 'Could not delete itinerary.')
    }
  }

  return (
    <section id="ai-planner" className="tripcraft-planner space-y-8">
      <div className="tripcraft-intro">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-emerald-700">
          <Sparkles size={16} />
          Powered by Gemini AI
        </p>

        <h2 className="tripcraft-title mt-2 text-2xl font-bold sm:text-3xl">
          Plan your trip with AI
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Generate a personalized travel plan, save it to your account's
          itinerary collection, and reopen it whenever you need it.
        </p>
      </div>

      <div className="tripcraft-main-grid grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <form
          onSubmit={handleGenerate}
          className="tripcraft-form space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div>
            <label
              htmlFor="ai-destination"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              <MapPin size={16} className="mr-2 inline text-indigo-600" />
              Destination
            </label>
            <input
              id="ai-destination"
              name="destination"
              value={form.destination}
              onChange={handleChange}
              placeholder="e.g. Goa, India"
              maxLength={100}
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ai-start-date"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                <CalendarDays size={16} className="mr-2 inline text-indigo-600" />
                Start date
              </label>
              <input
                id="ai-start-date"
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                min={today}
                required
                className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="ai-end-date"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Return date
              </label>
              <input
                id="ai-end-date"
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                min={form.startDate || today}
                required
                className="w-full min-w-0 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ai-travelers"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                <Users size={16} className="mr-2 inline text-indigo-600" />
                Travelers
              </label>
              <input
                id="ai-travelers"
                type="number"
                name="travelers"
                min="1"
                max="50"
                value={form.travelers}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label
                htmlFor="ai-budget"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                <Wallet size={16} className="mr-2 inline text-indigo-600" />
                Total budget (₹)
              </label>
              <input
                id="ai-budget"
                type="number"
                name="budget"
                min="1"
                max="100000000"
                step="1"
                value={form.budget}
                onChange={handleChange}
                placeholder="20000"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ai-interests"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              What are you interested in?
            </label>
            <textarea
              id="ai-interests"
              name="interests"
              value={form.interests}
              onChange={handleChange}
              placeholder="Beaches, adventure, local food, shopping..."
              rows={3}
              maxLength={500}
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
            >
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={isGenerating || isSaving}
            className="tripcraft-primary-button flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Creating your itinerary...
              </>
            ) : (
              <>
                <WandSparkles size={18} />
                Generate Itinerary
              </>
            )}
          </button>
        </form>

        <div className="tripcraft-result min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="tripcraft-result-header border-b border-slate-200 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white p-2.5 text-indigo-600 shadow-sm">
                <Sparkles size={21} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Your itinerary</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Generate, save, and revisit your travel plans
                </p>
              </div>
            </div>
          </div>

          <div className="ai-itinerary-controls">
            <label>
              Font family
              <select
                name="font"
                value={displaySettings.font}
                onChange={updateDisplaySetting}
              >
                <option value="Inter">Inter</option>
                <option value="Poppins">Poppins</option>
                <option value="Roboto">Roboto</option>
                <option value="Lato">Lato</option>
              </select>
            </label>

            <label>
              Font size
              <select
                name="fontSize"
                value={displaySettings.fontSize}
                onChange={updateDisplaySetting}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </label>

            <label>
              Layout
              <select
                name="layout"
                value={displaySettings.layout}
                onChange={updateDisplaySetting}
              >
                <option value="cards">Cards</option>
                <option value="timeline">Timeline</option>
                <option value="compact">Compact</option>
              </select>
            </label>

            <label>
              Accent theme
              <select
                name="accent"
                value={displaySettings.accent}
                onChange={updateDisplaySetting}
              >
                <option value="emerald">Emerald</option>
                <option value="blue">Blue</option>
                <option value="violet">Violet</option>
              </select>
            </label>
          </div>

          <div
            aria-live="polite"
            aria-busy={isGenerating}
            className="tripcraft-result-body max-h-[760px] min-h-64 overflow-y-auto p-5 sm:p-7"
          >
            {isGenerating ? (
              <div className="flex min-h-52 flex-col items-center justify-center text-center">
                <LoaderCircle size={36} className="animate-spin text-indigo-600" />
                <p className="mt-4 font-semibold text-slate-800">
                  Crafting your adventure...
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Organizing activities and estimated costs.
                </p>
              </div>
            ) : itinerary ? (
              <>
                <div
                  className={[
                    "ai-itinerary",
                    `ai-itinerary--${displaySettings.layout}`,
                    `ai-itinerary--${displaySettings.fontSize}`,
                    `ai-itinerary--${displaySettings.accent}`,
                  ].join(" ")}
                  style={{
                    fontFamily: {
                      Inter: "'Inter', sans-serif",
                      Poppins: "'Poppins', sans-serif",
                      Roboto: "'Roboto', sans-serif",
                      Lato: "'Lato', sans-serif",
                    }[displaySettings.font],
                  }}
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {itinerary}
                  </ReactMarkdown>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving || currentSavedId !== null}
                    className="tripcraft-save-button flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : currentSavedId ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <Save size={18} />
                    )}
                    {isSaving
                      ? 'Saving itinerary...'
                      : currentSavedId
                        ? 'Itinerary saved'
                        : 'Save Itinerary'}
                  </button>
                  <p className="mt-2 text-center text-xs text-slate-400">
                    Saved itineraries remain available after you refresh.
                  </p>
                </div>
              </>
            ) : (
              <div className="flex min-h-52 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
                  <WandSparkles size={28} />
                </div>
                <h4 className="mt-4 font-semibold text-slate-800">
                  Ready for your next adventure?
                </h4>
                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                  Enter your travel details to generate a personalized plan.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
            <History size={21} />
          </div>
          <div>
            <h3 className="text-xl font-bold">Saved itineraries</h3>
            <p className="text-sm text-slate-500">
              Your previously saved travel plans
            </p>
          </div>
        </div>

        {historyError && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {historyError}
          </div>
        )}

        {isLoadingSaved ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            Loading saved itineraries...
          </div>
        ) : savedItineraries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <History size={28} className="mx-auto text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700">
              No saved itineraries yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Generate a plan and click Save Itinerary to keep it here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {savedItineraries.map((item) => (
              <article
                key={item.id}
                className="tripcraft-saved-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm text-indigo-600">
                      <MapPin size={15} />
                      {item.destination}
                    </p>
                    <h4 className="mt-2 break-words text-lg font-bold text-slate-900">
                      {formatDate(item.startDate)} – {formatDate(item.endDate)}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteSaved(item.id)}
                    aria-label={`Delete itinerary for ${item.destination}`}
                    className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Users size={15} />
                    {item.travelers} traveler(s)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Wallet size={15} />
                    ₹{Number(item.budget).toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenSaved(item)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                >
                  <Eye size={17} />
                  Open Itinerary
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}
