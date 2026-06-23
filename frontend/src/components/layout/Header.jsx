import { useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Switch from '@radix-ui/react-switch';
import { SearchBar } from '../ui/SearchBar';
import { Button } from '../ui/Button';
import useAuthStore from '../../stores/authStore';
import useNoteStore from '../../stores/noteStore';

/**
 * Sticky glass header with hamburger toggle, app title, search, and user menu.
 * @param {{ onToggleSidebar: () => void }} props
 */
export function Header({ onToggleSidebar }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const setSearchQuery = useNoteStore((s) => s.setSearchQuery);

  const isDark = document.documentElement.classList.contains('dark');

  const handleThemeToggle = useCallback(() => {
    document.documentElement.classList.toggle('dark');
  }, []);

  const handleLogout = useCallback(() => {
    logout();
  }, [logout]);

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : '?';

  return (
    <header
      className={clsx(
        'fixed top-0 left-0 right-0 z-50 h-16',
        'bg-surface/80 backdrop-blur-xl border-b border-border',
        'flex items-center justify-between px-4 gap-4'
      )}
    >
      {/* Left section: hamburger + app title */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className={clsx(
            'inline-flex items-center justify-center rounded-xl p-2',
            'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
            'motion-safe:transition-colors motion-safe:duration-150',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'lg:hidden'
          )}
          aria-label="Toggle sidebar"
        >
          <svg
            className="h-6 w-6"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <span
          className={clsx(
            'font-bold text-xl',
            'bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent'
          )}
        >
          Slate
        </span>
      </div>

      {/* Center: search bar (hidden on mobile) */}
      <div className="hidden md:flex flex-1 max-w-md mx-auto">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search notes…"
          className="w-full"
        />
      </div>

      {/* Right section: user dropdown */}
      <div className="flex items-center gap-2 shrink-0">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className={clsx(
                'flex items-center justify-center h-9 w-9 rounded-full',
                'bg-gradient-to-br from-primary-500 to-secondary-500',
                'text-white text-sm font-semibold',
                'motion-safe:transition-all motion-safe:duration-200',
                'hover:shadow-glow',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
              )}
              aria-label="User menu"
            >
              {userInitial}
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              className={clsx(
                'z-50 min-w-[200px] rounded-xl border border-border',
                'bg-surface/95 backdrop-blur-xl shadow-xl p-1.5',
                'motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95',
                'motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95',
                'data-[side=bottom]:slide-in-from-top-2'
              )}
            >
              {/* User info */}
              <div className="px-3 py-2 border-b border-border mb-1">
                <p className="text-sm font-semibold text-foreground truncate">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-foreground-muted truncate">
                  {user?.email || ''}
                </p>
              </div>

              {/* Theme toggle */}
              <DropdownMenu.Item
                onSelect={(e) => e.preventDefault()}
                className={clsx(
                  'flex items-center justify-between gap-3 rounded-lg px-3 py-2',
                  'text-sm text-foreground cursor-default',
                  'outline-none data-[highlighted]:bg-surface-raised',
                  'motion-safe:transition-colors motion-safe:duration-150'
                )}
              >
                <div className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 text-foreground-muted"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                  </svg>
                  <span>Dark mode</span>
                </div>
                <Switch.Root
                  checked={isDark}
                  onCheckedChange={handleThemeToggle}
                  className={clsx(
                    'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full',
                    'border border-border bg-surface-raised',
                    'motion-safe:transition-colors motion-safe:duration-200',
                    'data-[state=checked]:bg-primary-600',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                  )}
                  aria-label="Toggle dark mode"
                >
                  <Switch.Thumb
                    className={clsx(
                      'pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm',
                      'motion-safe:transition-transform motion-safe:duration-200',
                      'translate-x-0 data-[state=checked]:translate-x-4'
                    )}
                  />
                </Switch.Root>
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="my-1 h-px bg-border" />

              {/* Logout */}
              <DropdownMenu.Item
                onSelect={handleLogout}
                className={clsx(
                  'flex items-center gap-2 rounded-lg px-3 py-2',
                  'text-sm text-error cursor-pointer',
                  'outline-none data-[highlighted]:bg-surface-raised',
                  'motion-safe:transition-colors motion-safe:duration-150'
                )}
              >
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Log out</span>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}

Header.propTypes = {
  onToggleSidebar: PropTypes.func.isRequired,
};
