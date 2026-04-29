import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchInteractions } from '../../redux/slices/interactionSlice'
import { PlusCircle, ClipboardList, TrendingUp, Users, ArrowRight, Smile, Meh, Frown } from 'lucide-react'

export default function Dashboard() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { list, loading } = useSelector((s) => s.interactions)

  useEffect(() => {
    dispatch(fetchInteractions())
  }, [])

  const positive = list.filter((i) => i.sentiment === 'positive').length
  const neutral = list.filter((i) => i.sentiment === 'neutral').length
  const negative = list.filter((i) => i.sentiment === 'negative').length
  const recent = list.slice(0, 5)

  const stats = [
    { label: 'Total Interactions', value: list.length, icon: ClipboardList, color: 'blue' },
    { label: 'Positive Sentiment', value: positive, icon: Smile, color: 'green' },
    { label: 'Neutral Sentiment', value: neutral, icon: Meh, color: 'yellow' },
    { label: 'Negative Sentiment', value: negative, icon: Frown, color: 'red' },
  ]

  const colorMap = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    red: 'bg-red-100 text-red-600',
  }

  return (
    <div className='space-y-6'>
      {/* Welcome */}
      <div className='bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white'>
        <h1 className='text-xl font-bold'>Welcome back, Field Rep 👋</h1>
        <p className='text-blue-200 text-sm mt-1'>Here's your HCP interaction overview.</p>
        <button
          onClick={() => navigate('/hcp/log')}
          className='mt-4 flex items-center gap-2 bg-white text-blue-700 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors'
        >
          <PlusCircle size={16} />
          Log New Interaction
        </button>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-4 gap-4'>
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className='bg-white rounded-xl border border-slate-200 p-4 shadow-sm'>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon size={20} />
            </div>
            <p className='text-2xl font-bold text-slate-800'>{value}</p>
            <p className='text-xs text-slate-500 mt-0.5'>{label}</p>
          </div>
        ))}
      </div>

      {/* Recent interactions */}
      <div className='bg-white rounded-xl border border-slate-200 shadow-sm'>
        <div className='flex items-center justify-between px-5 py-4 border-b border-slate-100'>
          <h3 className='text-sm font-bold text-slate-800'>Recent Interactions</h3>
          <button
            onClick={() => navigate('/hcp/interactions')}
            className='flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium'
          >
            View all
            <ArrowRight size={12} />
          </button>
        </div>
        <div className='divide-y divide-slate-50'>
          {loading && (
            <div className='text-center py-8 text-slate-400 text-sm'>Loading...</div>
          )}
          {!loading && recent.length === 0 && (
            <div className='text-center py-8 text-slate-400 text-sm'>No interactions yet.</div>
          )}
          {recent.map((item) => (
            <div key={item.id} className='flex items-center gap-4 px-5 py-3'>
              <div className='w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0'>
                <Users size={14} className='text-blue-600' />
              </div>
              <div className='flex-1 min-w-0'>
                <p className='text-sm font-medium text-slate-800 truncate'>{item.hcp_name}</p>
                <p className='text-xs text-slate-400'>{item.interaction_type} · {item.date}</p>
              </div>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                  item.sentiment === 'positive'
                    ? 'bg-green-100 text-green-700'
                    : item.sentiment === 'negative'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {item.sentiment}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
