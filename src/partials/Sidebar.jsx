
import React, { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';

function Sidebar({
  sidebarOpen,
  setSidebarOpen,
  variant = 'default',
}) {
  const trigger = useRef(null);
  const sidebar = useRef(null);

  // Close sidebar when clicking outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return;

      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      ) {
        return;
      }

      setSidebarOpen(false);
    };

    document.addEventListener('click', clickHandler);

    return () => {
      document.removeEventListener('click', clickHandler);
    };
  }, [sidebarOpen, setSidebarOpen]);

  // Close sidebar with Escape key
  useEffect(() => {
    const keyHandler = ({ key }) => {
      if (sidebarOpen && key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', keyHandler);

    return () => {
      document.removeEventListener('keydown', keyHandler);
    };
  }, [sidebarOpen, setSidebarOpen]);

  const menuItems = [
    {
      name: 'Dashboard PA',
      path: '/',
      icon: (
        <svg
          className="shrink-0 fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
        >
          <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
        </svg>
      ),
    },
    {
      name: 'Adira vs Peers',
      path: '/dashboard-peers',
      icon: (
        <svg
          className="shrink-0 fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
        >
          <path d="M3 3h2v18H3V3zm4 10h3v8H7v-8zm5-6h3v14h-3V7zm5 4h3v10h-3V11z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-w-fit">

      {/* Mobile Backdrop */}
      <div
        className={`fixed inset-0 bg-gray-900/30 z-40 lg:hidden transition-opacity duration-200 ${
          sidebarOpen
            ? 'opacity-100'
            : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <div
        id="sidebar"
        ref={sidebar}
        className={`flex flex-col absolute z-40 left-0 top-0 lg:static lg:left-auto lg:top-auto lg:translate-x-0 h-[100dvh] overflow-y-auto no-scrollbar w-64 shrink-0 bg-white dark:bg-gray-800 p-4 transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-64'
        } ${
          variant === 'v2'
            ? 'border-r border-gray-200 dark:border-gray-700/60'
            : 'rounded-r-2xl shadow-xs'
        }`}
      >

        {/* Sidebar Header */}
        <div className="flex items-center justify-end mb-10 px-2">

          {/* Close Button */}
          <button
            ref={trigger}
            className="lg:hidden text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            onClick={() => setSidebarOpen(false)}
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
          >
            <span className="sr-only">Close sidebar</span>
            ✕
          </button>

        </div>

        {/* Navigation */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xs uppercase text-gray-400 dark:text-gray-500 font-semibold px-3 mb-4">
              Main Menu
            </h3>

            <ul className="space-y-2">
              {menuItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    end
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition duration-150 ${
                        isActive
                          ? 'bg-violet-500/10 text-violet-500'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`
                    }
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Sidebar;
