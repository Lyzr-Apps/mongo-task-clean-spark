'use client'

import React from 'react'
import { FiPlus, FiFilter } from 'react-icons/fi'
import TaskCard from './TaskCard'
import { Task } from '@/lib/external/mongodb'

interface TaskListProps {
  tasks: Task[]
  loading: boolean
  onAddTask: () => void
  onToggleComplete: (taskId: string) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  onSmartPrioritize: () => void
  prioritizing: boolean
  filterBy: 'all' | 'priority' | 'date'
  onFilterChange: (filter: 'all' | 'priority' | 'date') => void
  viewTitle: string
}

export default function TaskList({
  tasks,
  loading,
  onAddTask,
  onToggleComplete,
  onEdit,
  onDelete,
  onSmartPrioritize,
  prioritizing,
  filterBy,
  onFilterChange,
  viewTitle,
}: TaskListProps) {
  return (
    <div className="flex-1 bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-900">{viewTitle}</h2>
          <div className="flex items-center gap-3">
            {/* Filter Dropdown */}
            <div className="relative">
              <select
                value={filterBy}
                onChange={(e) => onFilterChange(e.target.value as 'all' | 'priority' | 'date')}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-3 py-2 pr-8 text-sm text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">All Tasks</option>
                <option value="priority">By Priority</option>
                <option value="date">By Due Date</option>
              </select>
              <FiFilter className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Smart Prioritize Button */}
            <button
              onClick={onSmartPrioritize}
              disabled={prioritizing || tasks.length === 0}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow"
            >
              {prioritizing ? 'Analyzing...' : 'Smart Prioritize'}
            </button>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Loading tasks...</div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <p className="text-lg mb-2">No tasks yet</p>
            <p className="text-sm">Click the + button to add your first task</p>
          </div>
        ) : (
          <div className="space-y-3 max-w-4xl">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={onAddTask}
        className="fixed bottom-8 right-[400px] bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-all hover:scale-110"
        title="Add new task"
      >
        <FiPlus className="w-6 h-6" />
      </button>
    </div>
  )
}
