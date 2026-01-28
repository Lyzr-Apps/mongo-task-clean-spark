'use client'

import React from 'react'
import { FiCalendar, FiEdit2, FiTrash2 } from 'react-icons/fi'
import { Task } from '@/lib/external/mongodb'

interface TaskCardProps {
  task: Task
  onToggleComplete: (taskId: string) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const getPriorityColor = (priority?: number) => {
    if (!priority) return 'bg-gray-400'
    if (priority >= 8) return 'bg-red-500'
    if (priority >= 6) return 'bg-orange-500'
    if (priority >= 4) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getPriorityLabel = (priority?: number) => {
    if (!priority) return 'No Priority'
    if (priority >= 8) return 'High'
    if (priority >= 6) return 'Medium'
    if (priority >= 4) return 'Low'
    return 'Very Low'
  }

  const formatDate = (date: Date | string | null | undefined) => {
    if (!date) return null
    const d = new Date(date)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={task.completed || false}
          onChange={() => task._id && onToggleComplete(task._id)}
          className="mt-1 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className={`text-base font-medium ${task.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
              {task.title}
            </h3>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(task)}
                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Edit task"
              >
                <FiEdit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => task._id && onDelete(task._id)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Delete task"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {task.description && (
            <p className={`text-sm mb-2 ${task.completed ? 'text-gray-400' : 'text-gray-600'}`}>
              {task.description.length > 100
                ? `${task.description.substring(0, 100)}...`
                : task.description}
            </p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {task.priority !== undefined && (
              <span
                className={`${getPriorityColor(task.priority)} text-white text-xs px-2 py-1 rounded-full font-medium`}
              >
                {getPriorityLabel(task.priority)}
              </span>
            )}

            {task.dueDate && (
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <FiCalendar className="w-3 h-3" />
                {formatDate(task.dueDate)}
              </span>
            )}

            {task.tags && task.tags.length > 0 && (
              <div className="flex gap-1 flex-wrap">
                {task.tags.map((tag, index) => (
                  <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {task.priorityReasoning && (
            <p className="mt-2 text-xs text-gray-500 italic">
              {task.priorityReasoning}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
