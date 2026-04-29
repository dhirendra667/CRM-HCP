import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { createInteraction } from '../../redux/slices/interactionSlice'
import AIChatPanel from '../../components/HCP/AIChatPanel'
import toast from 'react-hot-toast'
import {
  User,
  Calendar,
  Clock,
  Users,
  MessageSquare,
  Package,
  Syringe,
  FileText,
  CheckSquare,
  Smile,
  Meh,
  Frown,
  Mic,
  Search,
  Plus,
  Loader2,
  Save,
  RotateCcw,
} from 'lucide-react'

const INTERACTION_TYPES = ['Meeting', 'Call', 'Email', 'Conference', 'Virtual']

const defaultForm = {
  hcp_name: '',
  interaction_type: 'Meeting',
  date: new Date().toISOString().split('T')[0],
  time: new Date().toTimeString().slice(0, 5),
  attendees: '',
  topics_discussed: '',
  materials_shared: '',
  samples_distributed: '',
  sentiment: 'neutral',
  outcomes: '',
  follow_up_actions: '',
  ai_summary: '',
}

// ─── Reusable field wrapper ───────────────────────────────────────────────────
function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className='flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide'>
        <Icon size={12} className='text-blue-500' />
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full text-sm text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400'

export default function LogInteraction() {
  const dispatch = useDispatch()
  const [form, setForm] = useState(defaultForm)
  const [saving, setSaving] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  // When AI chat extracts data, prefill the form
  const handleAIData = (data) => {
    setForm((f) => ({ ...f, ...data }))
    toast.success('Form prefilled from AI! Review and save.', { icon: '✨' })
  }

  const handleReset = () => {
    setForm(defaultForm)
    toast('Form cleared', { icon: '🔄' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.hcp_name.trim()) {
      toast.error('HCP Name is required')
      return
    }
    setSaving(true)
    try {
      await dispatch(createInteraction(form)).unwrap()
      toast.success('Interaction logged successfully!')
      setForm(defaultForm)
    } catch (err) {
      toast.error(err || 'Failed to save interaction')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className='grid grid-cols-[1fr_320px] gap-5 h-full'>
      {/* ─── Left: Form ─── */}
      <div className='bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col'>
        {/* Form header */}
        <div className='px-6 py-4 border-b border-slate-100 flex items-center justify-between'>
          <div>
            <h2 className='text-base font-bold text-slate-800'>Log HCP Interaction</h2>
            <p className='text-xs text-slate-500 mt-0.5'>Interaction Details</p>
          </div>
          <button
            type='button'
            onClick={handleReset}
            className='flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg px-3 py-1.5 hover:bg-slate-50 transition-all'
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>

        <form onSubmit={handleSubmit} className='flex-1 overflow-y-auto px-6 py-5 space-y-5'>
          {/* Row 1: HCP Name + Interaction Type */}
          <div className='grid grid-cols-2 gap-4'>
            <Field label='HCP Name' icon={User}>
              <input
                type='text'
                value={form.hcp_name}
                onChange={set('hcp_name')}
                placeholder='Search or select HCP...'
                className={inputClass}
                required
              />
            </Field>
            <Field label='Interaction Type' icon={MessageSquare}>
              <select
                value={form.interaction_type}
                onChange={set('interaction_type')}
                className={inputClass}
              >
                {INTERACTION_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Row 2: Date + Time */}
          <div className='grid grid-cols-2 gap-4'>
            <Field label='Date' icon={Calendar}>
              <input
                type='date'
                value={form.date}
                onChange={set('date')}
                className={inputClass}
              />
            </Field>
            <Field label='Time' icon={Clock}>
              <input
                type='time'
                value={form.time}
                onChange={set('time')}
                className={inputClass}
              />
            </Field>
          </div>

          {/* Attendees */}
          <Field label='Attendees' icon={Users}>
            <input
              type='text'
              value={form.attendees}
              onChange={set('attendees')}
              placeholder='Enter names or search...'
              className={inputClass}
            />
          </Field>

          {/* Topics Discussed */}
          <Field label='Topics Discussed' icon={MessageSquare}>
            <div className='relative'>
              <textarea
                rows={3}
                value={form.topics_discussed}
                onChange={set('topics_discussed')}
                placeholder='Enter key discussion points...'
                className={`${inputClass} resize-none pr-8`}
              />
              <button
                type='button'
                className='absolute bottom-2 right-2 text-slate-400 hover:text-blue-500 transition-colors'
                title='Summarize from Voice Note (Requires Consent)'
              >
                <Mic size={14} />
              </button>
            </div>
            <button
              type='button'
              className='mt-1.5 flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium'
            >
              <Mic size={12} />
              Summarize from Voice Note (Requires Consent)
            </button>
          </Field>

          {/* Materials Shared */}
          <Field label='Materials Shared / Samples Distributed' icon={Package}>
            <div className='space-y-2'>
              <div className='flex gap-2'>
                <input
                  type='text'
                  value={form.materials_shared}
                  onChange={set('materials_shared')}
                  placeholder='Materials Shared'
                  className={`${inputClass} flex-1`}
                />
                <button
                  type='button'
                  className='flex items-center gap-1 text-xs border border-slate-200 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap'
                >
                  <Search size={12} />
                  Search/Add
                </button>
              </div>
              <div className='flex gap-2'>
                <input
                  type='text'
                  value={form.samples_distributed}
                  onChange={set('samples_distributed')}
                  placeholder='Samples Distributed'
                  className={`${inputClass} flex-1`}
                />
                <button
                  type='button'
                  className='flex items-center gap-1 text-xs border border-slate-200 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap'
                >
                  <Plus size={12} />
                  Add Sample
                </button>
              </div>
            </div>
          </Field>

          {/* Sentiment */}
          <Field label='Observed/Inferred HCP Sentiment' icon={Smile}>
            <div className='flex gap-3'>
              {[
                { value: 'positive', label: 'Positive', Icon: Smile, color: 'green' },
                { value: 'neutral', label: 'Neutral', Icon: Meh, color: 'yellow' },
                { value: 'negative', label: 'Negative', Icon: Frown, color: 'red' },
              ].map(({ value, label, Icon, color }) => (
                <label
                  key={value}
                  className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border transition-all text-xs font-medium ${
                    form.sentiment === value
                      ? `border-${color}-400 bg-${color}-50 text-${color}-700`
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type='radio'
                    name='sentiment'
                    value={value}
                    checked={form.sentiment === value}
                    onChange={set('sentiment')}
                    className='hidden'
                  />
                  <Icon size={14} />
                  {label}
                </label>
              ))}
            </div>
          </Field>

          {/* Outcomes */}
          <Field label='Outcomes' icon={CheckSquare}>
            <textarea
              rows={2}
              value={form.outcomes}
              onChange={set('outcomes')}
              placeholder='Key outcomes or agreements...'
              className={`${inputClass} resize-none`}
            />
          </Field>

          {/* Follow-up Actions */}
          <Field label='Follow-up Actions' icon={CheckSquare}>
            <textarea
              rows={2}
              value={form.follow_up_actions}
              onChange={set('follow_up_actions')}
              placeholder='Enter next steps or tasks...'
              className={`${inputClass} resize-none`}
            />
          </Field>

          {/* AI Summary (read-only if AI generated) */}
          {form.ai_summary && (
            <div className='bg-blue-50 border border-blue-200 rounded-lg p-3'>
              <p className='text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1'>
                <FileText size={12} />
                AI Generated Summary
              </p>
              <p className='text-xs text-blue-800 leading-relaxed'>{form.ai_summary}</p>
            </div>
          )}

          {/* AI Suggested Follow-ups */}
          {form.follow_up_actions && (
            <div className='bg-amber-50 border border-amber-200 rounded-lg p-3'>
              <p className='text-xs font-semibold text-amber-700 mb-2'>AI Suggested Follow-ups:</p>
              {form.follow_up_actions.split('\n').filter(Boolean).map((action, i) => (
                <p key={i} className='text-xs text-amber-800 flex items-start gap-1.5 mb-1'>
                  <span className='text-amber-500 mt-0.5'>→</span>
                  {action.replace(/^[-•]\s*/, '')}
                </p>
              ))}
            </div>
          )}
        </form>

        {/* Form footer */}
        <div className='px-6 py-4 border-t border-slate-100 bg-slate-50'>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className='w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-lg px-4 py-2.5 transition-all shadow-sm'
          >
            {saving ? (
              <>
                <Loader2 size={16} className='animate-spin' />
                Saving...
              </>
            ) : (
              <>
                <Save size={16} />
                Log Interaction
              </>
            )}
          </button>
        </div>
      </div>

      {/* ─── Right: AI Chat ─── */}
      <div className='h-full' style={{ minHeight: '600px' }}>
        <AIChatPanel onDataExtracted={handleAIData} />
      </div>
    </div>
  )
}
