'use client'

import React, { useState, useEffect } from 'react'
import { FiDatabase, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'

export default function SettingsPanel() {
  const [mongoUri, setMongoUri] = useState('')
  const [dbName, setDbName] = useState('')
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => {
    // Load from env or localStorage
    const savedUri = process.env.NEXT_PUBLIC_MONGODB_URI || localStorage.getItem('mongodb_uri') || ''
    const savedDb = process.env.NEXT_PUBLIC_MONGODB_DB_NAME || localStorage.getItem('mongodb_db_name') || ''
    setMongoUri(savedUri)
    setDbName(savedDb)
  }, [])

  const handleTestConnection = async () => {
    setTesting(true)
    setTestResult(null)

    try {
      const response = await fetch('/api/mongodb', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'connect' }),
      })

      const result = await response.json()

      if (result.success) {
        setTestResult({
          success: true,
          message: `Connected to database: ${result.database}`,
        })
      } else {
        setTestResult({
          success: false,
          message: result.error || 'Connection failed',
        })
      }
    } catch (error: any) {
      setTestResult({
        success: false,
        message: error.message || 'Network error',
      })
    } finally {
      setTesting(false)
    }
  }

  const handleSave = () => {
    localStorage.setItem('mongodb_uri', mongoUri)
    localStorage.setItem('mongodb_db_name', dbName)
    alert('Settings saved! Please update your .env file with these values for persistent storage.')
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-6">
        <FiDatabase className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-semibold text-gray-900">MongoDB Configuration</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="mongoUri" className="block text-sm font-medium text-gray-700 mb-1">
            MongoDB Connection URI
          </label>
          <input
            type="text"
            id="mongoUri"
            value={mongoUri}
            onChange={(e) => setMongoUri(e.target.value)}
            placeholder="mongodb+srv://username:password@cluster.mongodb.net/"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">
            Your MongoDB connection string (stored in .env file)
          </p>
        </div>

        <div>
          <label htmlFor="dbName" className="block text-sm font-medium text-gray-700 mb-1">
            Database Name
          </label>
          <input
            type="text"
            id="dbName"
            value={dbName}
            onChange={(e) => setDbName(e.target.value)}
            placeholder="task_manager"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">
            The database name to use for storing tasks
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleTestConnection}
            disabled={testing || !mongoUri}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
          >
            Save to Local Storage
          </button>
        </div>

        {testResult && (
          <div
            className={`flex items-start gap-2 p-4 rounded-lg ${
              testResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}
          >
            {testResult.success ? (
              <FiCheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            ) : (
              <FiAlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            )}
            <div className="text-sm">{testResult.message}</div>
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-900 mb-2">Environment Variables</h3>
          <p className="text-xs text-gray-600 mb-2">
            Add these to your .env.local file for persistent storage:
          </p>
          <pre className="text-xs bg-gray-900 text-gray-100 p-3 rounded overflow-x-auto">
{`MONGODB_URI=${mongoUri || 'your-mongodb-connection-string'}
MONGODB_DB_NAME=${dbName || 'task_manager'}`}
          </pre>
        </div>
      </div>
    </div>
  )
}
