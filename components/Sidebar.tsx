'use client'

import React from 'react'
import { FiCheckSquare, FiCalendar, FiList, FiSettings } from 'react-icons/fi'

interface SidebarProps {
  activeView: 'all' | 'today' | 'completed' | 'settings'
  onViewChange: (view: 'all' | 'today' | 'completed' | 'settings') => void
  taskCounts: {
    all: number
    today: number
    completed: number
  }
}

export default function Sidebar({ activeView, onViewChange, taskCounts }: SidebarProps) {
  const navItems = [
    { id: 'all' as const, label: 'All Tasks', icon: FiList, count: taskCounts.all },
    { id: 'today' as const, label: 'Today', icon: FiCalendar, count: taskCounts.today },
    { id: 'completed' as const, label: 'Completed', icon: FiCheckSquare, count: taskCounts.completed },
    { id: 'settings' as const, label: 'Settings', icon: FiSettings, count: null },
  ]

  return (
    <div className="w-[200px] bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-blue-600">Smart Tasks</h1>
      </div>

      <nav className="flex-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 mb-1 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                <span className="text-sm">{item.label}</span>
              </div>
              {item.count !== null && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    isActive ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
