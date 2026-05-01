'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, GitBranch, UserPlus, Settings, TreePine } from 'lucide-react';

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/members', icon: Users, label: 'All Members' },
  { href: '/tree', icon: GitBranch, label: 'Family Tree' },
  { href: '/members/add', icon: UserPlus, label: 'Add Member' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 flex flex-col z-40"
      style={{ background: '#1a1209', borderRight: '1px solid #2d2015' }}>
      
      {/* Logo */}
      <div className="px-6 py-8 border-b" style={{ borderColor: '#2d2015' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #c9a84c, #9a7a2e)' }}>
            <TreePine size={20} color="#fff" />
          </div>
          <div>
            <h1 className="text-lg leading-tight" style={{
              fontFamily: 'Cormorant Garamond, serif',
              color: '#e8d5a3',
              fontWeight: 600
            }}>
              Musaayi Gwange
            </h1>
            <p className="text-xs" style={{ color: '#7a6a55' }}>Lineage System</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group"
              style={{
                background: isActive ? 'rgba(201,168,76,0.15)' : 'transparent',
                color: isActive ? '#c9a84c' : '#9a8a72',
              }}
            >
              <Icon size={18} style={{ color: isActive ? '#c9a84c' : '#7a6a55', 
                transition: 'color 0.2s' }} />
              <span className="text-sm font-medium"
                style={{ fontFamily: 'DM Sans, sans-serif' }}>
                {label}
              </span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full"
                  style={{ background: '#c9a84c' }} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t" style={{ borderColor: '#2d2015' }}>
        <p className="text-xs" style={{ color: '#4a3728', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic' }}>
          "Family is the compass that guides us."
        </p>
      </div>
    </aside>
  );
}
