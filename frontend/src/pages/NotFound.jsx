import { useNavigate } from 'react-router-dom'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className='min-h-screen flex items-center justify-center bg-slate-50'>
      <div className='text-center'>
        <p className='text-6xl font-bold text-slate-200'>404</p>
        <p className='text-slate-600 mt-2 text-lg font-medium'>Page not found</p>
        <button
          onClick={() => navigate('/')}
          className='mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors'
        >
          Go Home
        </button>
      </div>
    </div>
  )
}
