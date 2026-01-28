'use client'

import React, { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import TaskList from '@/components/TaskList'
import AddTaskModal from '@/components/AddTaskModal'
import AIChatPanel from '@/components/AIChatPanel'
import SettingsPanel from '@/components/SettingsPanel'
import { mongoClient, Task } from '@/lib/external/mongodb'
import { callAIAgent } from '@/lib/aiAgent'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function Home() {
  // State
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState<'all' | 'today' | 'completed' | 'settings'>('all')
  const [filterBy, setFilterBy] = useState<'all' | 'priority' | 'date'>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [isPrioritizing, setIsPrioritizing] = useState(false)
  const [isChatCollapsed, setIsChatCollapsed] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)

  // Load tasks on mount
  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    setLoading(true)
    const result = await mongoClient.readTasks({}, 100)
    if (result.success && result.data) {
      setTasks(result.data.tasks)
    }
    setLoading(false)
  }

  // Filter and sort tasks
  const getFilteredTasks = () => {
    let filtered = [...tasks]

    // Filter by view
    if (activeView === 'completed') {
      filtered = filtered.filter(task => task.completed)
    } else if (activeView === 'today') {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      filtered = filtered.filter(task => {
        if (!task.dueDate) return false
        const dueDate = new Date(task.dueDate)
        dueDate.setHours(0, 0, 0, 0)
        return dueDate.getTime() === today.getTime()
      })
    } else if (activeView === 'all') {
      filtered = filtered.filter(task => !task.completed)
    }

    // Sort by filter
    if (filterBy === 'priority') {
      filtered.sort((a, b) => (b.priority || 0) - (a.priority || 0))
    } else if (filterBy === 'date') {
      filtered.sort((a, b) => {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      })
    }

    return filtered
  }

  // Task counts
  const getTaskCounts = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return {
      all: tasks.filter(t => !t.completed).length,
      today: tasks.filter(t => {
        if (!t.dueDate || t.completed) return false
        const dueDate = new Date(t.dueDate)
        dueDate.setHours(0, 0, 0, 0)
        return dueDate.getTime() === today.getTime()
      }).length,
      completed: tasks.filter(t => t.completed).length,
    }
  }

  // Get view title
  const getViewTitle = () => {
    switch (activeView) {
      case 'all':
        return 'My Tasks'
      case 'today':
        return 'Today\'s Tasks'
      case 'completed':
        return 'Completed Tasks'
      case 'settings':
        return 'Settings'
      default:
        return 'My Tasks'
    }
  }

  // Task operations
  const handleAddTask = async (taskData: Partial<Task>) => {
    if (taskData._id) {
      // Update existing task
      const result = await mongoClient.updateTask(taskData._id, taskData)
      if (result.success) {
        await loadTasks()
      }
    } else {
      // Create new task
      const result = await mongoClient.createTask({
        title: taskData.title!,
        description: taskData.description,
        dueDate: taskData.dueDate,
        tags: taskData.tags,
        completed: false,
      })
      if (result.success) {
        await loadTasks()
      }
    }
  }

  const handleToggleComplete = async (taskId: string) => {
    const task = tasks.find(t => t._id === taskId)
    if (!task) return

    const result = await mongoClient.updateTask(taskId, {
      completed: !task.completed,
    })

    if (result.success) {
      await loadTasks()
    }
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleDeleteTask = async (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      const result = await mongoClient.deleteTask(taskId)
      if (result.success) {
        await loadTasks()
      }
    }
  }

  // AI operations
  const handleSmartPrioritize = async () => {
    setIsPrioritizing(true)

    const incompleteTasks = tasks.filter(t => !t.completed)
    if (incompleteTasks.length === 0) {
      addChatMessage({
        role: 'assistant',
        content: 'You don\'t have any tasks to prioritize. Add some tasks first!',
        timestamp: new Date(),
      })
      setIsPrioritizing(false)
      return
    }

    // Format tasks for agent
    const taskSummary = incompleteTasks.map((t, i) => {
      let summary = `${i + 1}. Task: "${t.title}"`
      if (t.description) summary += `\n   Description: "${t.description}"`
      if (t.dueDate) summary += `\n   Due Date: ${new Date(t.dueDate).toLocaleDateString()}`
      if (t.tags && t.tags.length > 0) summary += `\n   Tags: ${t.tags.join(', ')}`
      return summary
    }).join('\n\n')

    const message = `I have these tasks to prioritize:\n\n${taskSummary}\n\nPlease analyze and provide priority rankings with explanations.`

    // Call agent
    const response = await callAIAgent(message, '697a770ade27522f82688052', {
      user_id: 'user_001',
      session_id: sessionId,
    })

    if (response.success && response.response.result.response) {
      addChatMessage({
        role: 'user',
        content: 'Please prioritize my tasks',
        timestamp: new Date(),
      })
      addChatMessage({
        role: 'assistant',
        content: response.response.result.response,
        timestamp: new Date(),
      })
    } else {
      addChatMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error while analyzing your tasks. Please try again.',
        timestamp: new Date(),
      })
    }

    setIsPrioritizing(false)
  }

  const handleChatMessage = async (userMessage: string) => {
    // Add user message
    addChatMessage({
      role: 'user',
      content: userMessage,
      timestamp: new Date(),
    })

    setIsChatLoading(true)

    // Prepare context with current tasks
    const taskContext = tasks
      .filter(t => !t.completed)
      .map(t => `- ${t.title}${t.dueDate ? ` (Due: ${new Date(t.dueDate).toLocaleDateString()})` : ''}`)
      .join('\n')

    const contextualMessage = taskContext
      ? `My current tasks:\n${taskContext}\n\nQuestion: ${userMessage}`
      : userMessage

    // Call agent
    const response = await callAIAgent(contextualMessage, '697a770ade27522f82688052', {
      user_id: 'user_001',
      session_id: sessionId,
    })

    if (response.success && response.response.result.response) {
      addChatMessage({
        role: 'assistant',
        content: response.response.result.response,
        timestamp: new Date(),
      })
    } else {
      addChatMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      })
    }

    setIsChatLoading(false)
  }

  const addChatMessage = (message: ChatMessage) => {
    setChatMessages(prev => [...prev, message])
  }

  // Render settings view
  if (activeView === 'settings') {
    return (
      <div className="h-screen flex">
        <Sidebar
          activeView={activeView}
          onViewChange={setActiveView}
          taskCounts={getTaskCounts()}
        />
        <div className="flex-1 bg-gray-50 overflow-y-auto p-8">
          <SettingsPanel />
        </div>
      </div>
    )
  }

  // Main dashboard view
  return (
    <div className="h-screen flex overflow-hidden">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        taskCounts={getTaskCounts()}
      />

      <TaskList
        tasks={getFilteredTasks()}
        loading={loading}
        onAddTask={() => {
          setEditingTask(null)
          setIsModalOpen(true)
        }}
        onToggleComplete={handleToggleComplete}
        onEdit={handleEditTask}
        onDelete={handleDeleteTask}
        onSmartPrioritize={handleSmartPrioritize}
        prioritizing={isPrioritizing}
        filterBy={filterBy}
        onFilterChange={setFilterBy}
        viewTitle={getViewTitle()}
      />

      <AIChatPanel
        messages={chatMessages}
        onSendMessage={handleChatMessage}
        isLoading={isChatLoading}
        isCollapsed={isChatCollapsed}
        onToggleCollapse={() => setIsChatCollapsed(!isChatCollapsed)}
      />

      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingTask(null)
        }}
        onSave={handleAddTask}
        editingTask={editingTask}
      />
    </div>
  )
}
