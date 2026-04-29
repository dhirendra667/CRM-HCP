import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInteractions, deleteInteraction, updateInteraction } from '../../redux/slices/interactionSlice'
import toast from 'react-hot-toast'
import {
  Search,
  Trash2,
  Edit3,
  X,
  Save,
  Loader2,
  Calendar,
  User,
  Tag,
  Smile,
  Meh,
  Frown,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

const SentimentIcon = ({ s }) => {
  if (s === 'positive') return <Smile size={14} className='text-green-500' />
  if (s === 'negative') return <Frown size={14} className='text-red-500' />
  return <Meh size={14} className='text-yellow-500' />
}

const SentimentBadge = ({ s }) => {
  const map = {
    positive: 'bg-green-100 text-green-700',
    neutral: 'bg-yellow-100 text-yellow-700',
    negative: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize flex items-center gap-1 ${map[s] || map.neutral}`}>
      <SentimentIcon s={s} />
      {s}
    </span>
  )
}

export default function InteractionList() {
  const dispatch = useDispatch()
  const { list, loading } = useSelector((s) => s.interactions)
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState(null)
  const [editField, setEditField] = useState('')
  const [editValue, setEditValue] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    dispatch(fetchInteractions())
  }, [])

  const filtered = list.filter(
    (i) =>
      i.hcp_name.toLowerCase().includes(search.toLowerCase()) ||
      i.interaction_type.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id) => {
    if (!confirm('Delete this interaction?')) return
    try {
      await dispatch(deleteInteraction(id)).unwrap()
      toast.success('Interaction deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  const startEdit = (interaction, field) => {
    setEditId(interaction.id)
    setEditField(field)
    setEditValue(interaction[field] || '')
  }

  const cancelEdit = () => {
    setEditId(null)
    setEditField('')
    setEditValue('')
  }

  const saveEdit = async (id) => {
    setSaving(true)
    try {
      await dispatch(updateInteraction({ id, data: { [editField]: editValue } })).unwrap()
      toast.success('Updated successfully')
      cancelEdit()
    } catch {
      toast.error('Update failed')
    } finally {
      setSaving(false)
    }
  }

  const typeBadgeColor = (type) => {
    const map = {
      Meeting: 'bg-blue-100 text-blue-700',
      Call: 'bg-purple-100 text-purple-700',
      Email: 'bg-indigo-100 text-indigo-700',
      Conference: 'bg-teal-100 text-teal-700',
      Virtual: 'bg-cyan-100 text-cyan-700',
    }
    return map[type] || 'bg-slate-100 text-slate-600'
  }

  return (
    <div className='space-y-4'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-base font-bold text-slate-800'>All Interactions</h2>
          <p className='text-xs text-slate-500 mt-0.5'>{filtered.length} total records</p>
        </div>
        <div className='relative'>
          <Search size={14} className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400' />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search by HCP or type...'
            className='pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white w-64 transition-all'
          />
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className='flex items-center justify-center py-16'>
          <Loader2 size={24} className='animate-spin text-blue-500' />
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className='text-center py-16 bg-white rounded-xl border border-slate-200'>
          <p className='text-slate-400 text-sm'>No interactions found.</p>
        </div>
      )}

      {/* List */}
      <div className='space-y-2'>
        {filtered.map((item) => (
          <div key={item.id} className='bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden'>
            {/* Row */}
            <div className='flex items-center gap-4 px-5 py-4'>
              <div className='w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0'>
                <User size={18} className='text-blue-600' />
              </div>

              <div className='flex-1 min-w-0'>
                <div className='flex items-center gap-2'>
                  <p className='text-sm font-semibold text-slate-800 truncate'>{item.hcp_name}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${typeBadgeColor(item.interaction_type)}`}>
                    {item.interaction_type}
                  </span>
                </div>
                <div className='flex items-center gap-3 mt-1'>
                  <span className='flex items-center gap-1 text-xs text-slate-400'>
                    <Calendar size={11} />
                    {item.date} {item.time}
                  </span>
                  {item.topics_discussed && (
                    <span className='text-xs text-slate-400 truncate max-w-xs'>
                      {item.topics_discussed.substring(0, 60)}...
                    </span>
                  )}
                </div>
              </div>

              <div className='flex items-center gap-3 flex-shrink-0'>
                <SentimentBadge s={item.sentiment} />
                <button
                  onClick={() => startEdit(item, 'outcomes')}
                  className='text-slate-400 hover:text-blue-600 transition-colors'
                  title='Quick edit outcomes'
                >
                  <Edit3 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className='text-slate-400 hover:text-red-500 transition-colors'
                  title='Delete'
                >
                  <Trash2 size={15} />
                </button>
                <button
                  onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                  className='text-slate-400 hover:text-slate-600 transition-colors'
                >
                  {expanded === item.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>

            {/* Expanded detail */}
            {expanded === item.id && (
              <div className='border-t border-slate-100 px-5 py-4 bg-slate-50 grid grid-cols-2 gap-4 text-xs'>
                {[
                  ['Attendees', 'attendees'],
                  ['Topics Discussed', 'topics_discussed'],
                  ['Materials Shared', 'materials_shared'],
                  ['Samples Distributed', 'samples_distributed'],
                  ['Outcomes', 'outcomes'],
                  ['Follow-up Actions', 'follow_up_actions'],
                ].map(([label, field]) => (
                  <div key={field}>
                    <p className='font-semibold text-slate-500 mb-1'>{label}</p>
                    {editId === item.id && editField === field ? (
                      <div className='flex gap-2'>
                        <textarea
                          rows={2}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className='flex-1 text-xs border border-blue-300 rounded px-2 py-1 resize-none focus:ring-1 focus:ring-blue-500'
                        />
                        <div className='flex flex-col gap-1'>
                          <button
                            onClick={() => saveEdit(item.id)}
                            disabled={saving}
                            className='text-white bg-blue-600 rounded p-1 hover:bg-blue-700 transition-colors'
                          >
                            {saving ? <Loader2 size={12} className='animate-spin' /> : <Save size={12} />}
                          </button>
                          <button onClick={cancelEdit} className='text-slate-500 border rounded p-1 hover:bg-slate-100'>
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p
                        className='text-slate-700 cursor-pointer hover:text-blue-600 transition-colors'
                        onClick={() => startEdit(item, field)}
                        title='Click to edit'
                      >
                        {item[field] || <span className='text-slate-400 italic'>—</span>}
                      </p>
                    )}
                  </div>
                ))}
                {item.ai_summary && (
                  <div className='col-span-2 bg-blue-50 border border-blue-200 rounded-lg p-3 mt-1'>
                    <p className='font-semibold text-blue-700 mb-1'>AI Summary</p>
                    <p className='text-blue-800 leading-relaxed'>{item.ai_summary}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
