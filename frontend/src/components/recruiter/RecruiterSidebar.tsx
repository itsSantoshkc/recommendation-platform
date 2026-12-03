import { Link, useLocation } from '@tanstack/react-router'
import {
  LayoutDashboard,
  Briefcase,
  Users,
  ClipboardList,
  DollarSign,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react'
import { cn } from '#/lib/utils'
import { useState } from 'react'
import { authClient } from '#/lib/auth-client.ts'

interface RecruiterSidebarProps {
  className?: string
}

const navigation = [
  { name: 'Dashboard', href: '/recruiter/dashboard', icon: LayoutDashboard },
  { name: 'Jobs', href: '/recruiter/job', icon: Briefcase },
  { name: 'Candidates', href: '/recruiter/candidates', icon: Users },
  {
    name: 'Applications',
    href: '/recruiter/applications',
    icon: ClipboardList,
  },
  { name: 'Interviews', href: '/recruiter/interviews', icon: DollarSign },
  { name: 'Settings', href: '/recruiter/settings', icon: Settings },
]

export function RecruiterSidebar({ className }: RecruiterSidebarProps) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const { data: session } = authClient.useSession()
  const user = session?.user

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar - always fixed so it never takes space in document flow */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-background transition-all duration-300',
          collapsed ? 'w-16' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          className,
        )}
        aria-label="Recruiter navigation"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border lg:px-6">
          {!collapsed && (
            <Link
              to="/recruiter/dashboard"
              className="flex items-center gap-2 text-lg font-semibold text-foreground"
            >
              <Briefcase className="h-6 w-6 text-primary" />
              <span>Recruiter</span>
            </Link>
          )}
          <Link
            to="/recruiter/dashboard"
            className={cn(
              'flex items-center justify-center rounded-lg p-2 text-muted-foreground transition-colors hover:text-foreground hover:bg-accent',
              collapsed && 'mx-auto',
            )}
            aria-label="Recruiter Dashboard"
          >
            <Briefcase className="h-6 w-6 text-primary" />
          </Link>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 space-y-1 p-3 lg:p-4"
          aria-label="Main navigation"
        >
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  collapsed && 'justify-center px-2',
                )}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
              >
                <item.icon
                  className={cn(
                    'h-5 w-5 flex-shrink-0',
                    collapsed && 'mx-auto',
                  )}
                />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-3 lg:p-4">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
              <button
                className="flex items-center justify-center rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                aria-label="Logout"
                onClick={() => authClient.signOut()}
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <button
              className="flex items-center justify-center mx-auto rounded-lg p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              aria-label="Logout"
              onClick={() => authClient.signOut()}
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}

          {/* Toggle button */}
          <button
            className={cn(
              'fixed bottom-4 left-1/2 -translate-x-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground transition-all duration-200 md:hidden',
              collapsed && 'rotate-180',
            )}
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile toggle button */}
      <button
        className="md:hidden fixed bottom-4 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-lg"
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
      >
        <Menu className="h-6 w-6" />
      </button>
    </>
  )
}
