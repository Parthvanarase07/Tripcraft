import AuthPage from './components/AuthPage'
import AiTripPlanner from "./components/AiTripPlanner";
import { authFetch } from './lib/api'

import { useEffect, useState } from 'react'
import {
  Compass,
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  Plus,
  ArrowRight,
  Plane,
  X,
  Sparkles,
} from 'lucide-react'

const destinations = [
  {
    name: 'Goa',
    country: 'India',
    image:
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80',
    description: 'Beaches, sunsets and coastal escapes',
  },
  {
    name: 'Udaipur',
    country: 'Rajasthan, India',
    image:
      'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=80',
    description: 'Lakes, palaces and royal charm',
  },
  {
    name: 'Manali',
    country: 'Himachal Pradesh, India',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
    description: 'Mountains, fresh air and adventure',
  },
]

function formatDate(date) {
  if (!date) return 'Date not selected'

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const API_URL = '/api/trips'

async function getTrips() {
  const response = await authFetch(API_URL)
  if (!response.ok) throw new Error('Failed to load trips.')
  return response.json()
}

async function saveTrip(trip) {
  const response = await authFetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trip),
  })
  if (!response.ok) throw new Error('Failed to save trip.')
  return response.json()
}

async function removeTrip(id) {
  const response = await authFetch(`${API_URL}/${id}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('Failed to delete trip.')
}

function App() {
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('tripcraft_token'))
  const [authUser, setAuthUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tripcraft_user') || 'null') } catch { return null }
  })

  useEffect(() => {
    function handleUnauthorized() {
      setAuthToken(null)
      setAuthUser(null)
    }
    window.addEventListener('tripcraft:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('tripcraft:unauthorized', handleUnauthorized)
  }, [])

  const [trips, setTrips] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '',
    destination: '',
    startDate: '',
    endDate: '',
    travelers: 2,
    budget: '',
  })

  useEffect(() => {
    if (!authToken) {
      setTrips([])
      setIsLoading(false)
      return
    }

    async function loadTrips() {
      try {
        setPageError('')
        const savedTrips = await getTrips()
        setTrips(savedTrips)
      } catch (error) {
        setPageError(error.message || 'Could not connect to the backend.')
      } finally {
        setIsLoading(false)
      }
    }

    loadTrips()
  }, [authToken])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function createTrip(event) {
    event.preventDefault()

    if (form.endDate < form.startDate) {
      alert('Return date must be on or after the start date.')
      return
    }

    const newTrip = {
      title: form.title.trim(),
      destination: form.destination.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      travelers: Number(form.travelers),
      budget: Number(form.budget),
    }

    try {
      setIsSaving(true)
      setPageError('')
      const savedTrip = await saveTrip(newTrip)
      setTrips((current) => [savedTrip, ...current])
      setForm({
        title: '',
        destination: '',
        startDate: '',
        endDate: '',
        travelers: 2,
        budget: '',
      })
      setShowForm(false)
    } catch (error) {
      setPageError(error.message || 'Could not save the trip.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteTrip(id) {
    try {
      setPageError('')
      await removeTrip(id)
      setTrips((current) => current.filter((trip) => trip.id !== id))
    } catch (error) {
      setPageError(error.message || 'Could not delete the trip.')
    }
  }

  const totalBudget = trips.reduce(
    (total, trip) => total + trip.budget,
    0,
  )

  function handleAuthenticated(data) {
    setAuthToken(data.token)
    setAuthUser(data.user)
    setIsLoading(true)
  }

  function handleLogout() {
    localStorage.removeItem('tripcraft_token')
    localStorage.removeItem('tripcraft_user')
    setAuthToken(null)
    setAuthUser(null)
    setTrips([])
  }

  if (!authToken) {
    return <AuthPage onAuthenticated={handleAuthenticated} />
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-3">
            <span className="rounded-xl bg-indigo-600 p-2.5 text-white">
              <Compass size={23} />
            </span>
            <span className="text-xl font-extrabold tracking-tight">
              TripCraft
            </span>
          </a>

          <div className="hidden items-center gap-2 text-sm text-slate-500 md:flex">
            <MapPin size={16} />
            Your next adventure starts here
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">{authUser?.name || 'Traveller'}</p>
              <p className="text-xs text-slate-500">{authUser?.email || ''}</p>
            </div>
            <button onClick={handleLogout} className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Log out</button>
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <Plus size={18} />
              Plan a trip
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-12 px-5 py-8 lg:px-8 lg:py-12">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-800 px-6 py-12 text-white sm:px-10 sm:py-16">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium">
              <Sparkles size={14} />
              YOUR PERSONAL TRAVEL PLANNER
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              The world is yours
              <br />
              to <span className="text-indigo-300">explore.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-indigo-100 sm:text-base">
              Discover destinations, organize your trips and plan
              your budget. Soon, your AI travel assistant will help
              you turn ideas into unforgettable journeys.
            </p>

            <button
              onClick={() => setShowForm(true)}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-indigo-950 transition hover:bg-indigo-50"
            >
              Start planning
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[50px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-40 right-20 h-80 w-80 rounded-full border-[45px] border-violet-300/10" />
        </section>

        <AiTripPlanner />

        <section className="grid gap-4 sm:grid-cols-3">
          <Stat
            icon={<Compass size={21} />}
            label="Trips planned"
            value={trips.length}
          />
          <Stat
            icon={<Users size={21} />}
            label="Travelers"
            value={trips.reduce((sum, trip) => sum + trip.travelers, 0)}
          />
          <Stat
            icon={<Wallet size={21} />}
            label="Total budget"
            value={`₹${totalBudget.toLocaleString('en-IN')}`}
          />
        </section>

        <section>
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Get inspired
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Popular destinations
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Pick a place that matches your next adventure.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {destinations.map((destination) => (
              <article
                key={destination.name}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-800">
                    {destination.country}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="text-xl font-bold">
                    {destination.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {destination.description}
                  </p>

                  <button
                    onClick={() => {
                      setForm((current) => ({
                        ...current,
                        destination: destination.name,
                        title: `${destination.name} getaway`,
                      }))
                      setShowForm(true)
                    }}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Plan this trip
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
              Your collection
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              My trips
            </h2>
          </div>

          {pageError && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {pageError}
            </div>
          )}

          {isLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
              Loading your trips...
            </div>
          ) : trips.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <Plane size={34} className="mx-auto text-indigo-500" />
              <h3 className="mt-4 text-lg font-bold">
                Your next adventure starts here
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Create a trip to see it in your collection.
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Create your first trip
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {trips.map((trip) => (
                <article
                  key={trip.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="flex items-center gap-2 text-sm text-indigo-600">
                        <MapPin size={15} />
                        {trip.destination}
                      </p>
                      <h3 className="mt-2 text-xl font-bold">
                        {trip.title}
                      </h3>
                    </div>

                    <button
                      onClick={() => handleDeleteTrip(trip.id)}
                      aria-label={`Delete ${trip.title}`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 text-sm text-slate-500">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={17} />
                      {formatDate(trip.startDate)}
                    </p>
                    <p className="flex items-center gap-2">
                      <Users size={17} />
                      {trip.travelers} traveler(s)
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-500">Planned budget</p>
                    <p className="mt-1 text-lg font-bold">
                      ₹{trip.budget.toLocaleString('en-IN')}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <form
            onSubmit={createTrip}
            className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Plan a new trip</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Tell us about your next adventure.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Trip name">
                <input
                  name="title"
                  required
                  maxLength={100}
                  className="field"
                  placeholder="Weekend escape"
                  value={form.title}
                  onChange={handleChange}
                />
              </Field>

              <Field label="Destination">
                <input
                  name="destination"
                  required
                  maxLength={100}
                  className="field"
                  placeholder="Goa, India"
                  value={form.destination}
                  onChange={handleChange}
                />
              </Field>

              <Field label="Start date">
                <input
                  name="startDate"
                  required
                  type="date"
                  className="field"
                  value={form.startDate}
                  onChange={handleChange}
                />
              </Field>

              <Field label="Return date">
                <input
                  name="endDate"
                  required
                  type="date"
                  min={form.startDate || undefined}
                  className="field"
                  value={form.endDate}
                  onChange={handleChange}
                />
              </Field>

              <Field label="Number of travelers">
                <input
                  name="travelers"
                  required
                  type="number"
                  min="1"
                  max="50"
                  className="field"
                  value={form.travelers}
                  onChange={handleChange}
                />
              </Field>

              <Field label="Budget (INR)">
                <input
                  name="budget"
                  required
                  type="number"
                  min="1"
                  max="100000000"
                  className="field"
                  placeholder="10000"
                  value={form.budget}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="mt-6 w-full rounded-xl disabled:cursor-not-allowed disabled:opacity-60 bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              {isSaving ? 'Saving...' : 'Save trip'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

function Stat({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
        {icon}
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold">{value}</p>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  )
}

export default App
