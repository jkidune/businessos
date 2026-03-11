import { NavLink } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

const NAV = [
  { to: '/dashboard', label: 'Dashboard',      emoji: '⬡', adminOnly: true  },
  { to: '/inventory', label: 'Inventory',       emoji: '◫', adminOnly: true  },
  { to: '/purchases', label: 'Purchases',       emoji: '⊕', adminOnly: true  },
  { to: '/pos',       label: 'Point of Sale',   emoji: '◎', adminOnly: false },
  { to: '/marketing', label: 'Marketing & ROI', emoji: '▷', adminOnly: true  },
]

export default function Sidebar() {
  const { user, isAdmin, signOut } = useAuthStore()
  const nav = NAV.filter(item => !item.adminOnly || isAdmin())

  return (
    <aside className="w-[220px] h-screen fixed left-0 top-0 bg-[#FFFDF7] border-r border-stone-200 flex flex-col px-3.5 py-6">
      <div className="flex items-center gap-2.5 mb-1 px-1">
        <div className="w-8 h-8 rounded-[9px] bg-brand-yellow flex items-center justify-center shrink-0">
          <span className="font-display text-[17px] font-black text-stone-900">B</span>
        </div>
        <span className="font-display text-[17px] font-bold text-stone-900">BusinessOS</span>
      </div>
      <p className="text-[11px] text-stone-400 mb-7 ml-[44px]">Rose Beauty Palace</p>

      <nav className="flex-1 flex flex-col gap-0.5">
        {nav.map(item => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm transition-all
               ${isActive
                 ? 'bg-brand-yellow-light text-brand-yellow-dark font-semibold'
                 : 'text-stone-500 hover:bg-stone-100'}`
            }>
            <span className="text-base shrink-0">{item.emoji}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-stone-200 pt-4">
        <div className="flex items-center gap-2.5 px-1 mb-3">
          <div className="w-8 h-8 rounded-full bg-brand-yellow-light flex items-center justify-center text-base shrink-0">👤</div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-stone-900 truncate leading-tight">{user?.name}</p>
            <p className="text-[11px] text-stone-400 capitalize">{user?.role}</p>
          </div>
        </div>
        <button onClick={signOut}
          className="w-full text-left text-[12px] text-stone-400 hover:text-stone-700 px-1 transition-colors">
          Sign out →
        </button>
      </div>
    </aside>
  )
}
