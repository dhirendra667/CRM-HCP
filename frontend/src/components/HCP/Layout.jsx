import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Stethoscope,
  ChevronRight,
} from 'lucide-react'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/hcp/log', label: 'Log Interaction', icon: PlusCircle },
  { to: '/hcp/interactions', label: 'All Interactions', icon: ClipboardList },
]

export default function Layout() {
  const location = useLocation()

  const getPageTitle = () => {
    const match = navItems.find((n) => n.to === location.pathname)
    return match?.label || 'CRM HCP'
  }

  return (
    <div className='flex h-screen overflow-hidden bg-slate-50'>
      {/* Sidebar */}
      <aside className='w-64 bg-slate-900 flex flex-col flex-shrink-0'>
        {/* Logo */}
        <div className='flex items-center gap-3 px-6 py-5 border-b border-slate-700'>
          <div className='w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center'>
            <Stethoscope size={20} className='text-white' />
          </div>
          <div>
            <p className='text-white font-semibold text-sm leading-none'>PharmaCRM</p>
            <p className='text-slate-400 text-xs mt-0.5'>HCP Module</p>
          </div>
        </div>

        {/* Nav */}
        <nav className='flex-1 px-3 py-4 space-y-1'>
          <p className='text-slate-500 text-xs font-semibold uppercase tracking-wider px-3 mb-3'>
            Main Menu
          </p>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom user badge */}
        <div className='px-4 py-4 border-t border-slate-700'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold'>
              FR
            </div>
            <div>
              <p className='text-white text-xs font-medium'>Field Rep</p>
              <p className='text-slate-400 text-xs'>Life Sciences</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className='flex-1 flex flex-col overflow-hidden'>
        {/* Top bar */}
        <header className='h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-2 flex-shrink-0'>
          <span className='text-slate-400 text-sm'>HCP Module</span>
          <ChevronRight size={14} className='text-slate-300' />
          <span className='text-slate-700 font-semibold text-sm'>{getPageTitle()}</span>
        </header>

        {/* Page content */}
        <main className='flex-1 overflow-y-auto p-6'>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
