'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Bell, BellOff, Flame, Check } from 'lucide-react'

interface Habit {
  id: string
  name: string
  color: string
  completedDates: string[]
  reminderTime: string | null
  reminderEnabled: boolean
}

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [newHabitName, setNewHabitName] = useState('')
  const [newHabitColor, setNewHabitColor] = useState('#6366f1')
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null)
  const [reminderTime, setReminderTime] = useState('09:00')

  const colors = [
    '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
    '#f97316', '#eab308', '#22c55e', '#10b981',
    '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1'
  ]

  useEffect(() => {
    const stored = localStorage.getItem('habits')
    if (stored) {
      setHabits(JSON.parse(stored))
    }

    requestNotificationPermission()
  }, [])

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
    scheduleNotifications()
  }, [habits])

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  const scheduleNotifications = () => {
    habits.forEach(habit => {
      if (habit.reminderEnabled && habit.reminderTime) {
        const today = getTodayString()
        if (!habit.completedDates.includes(today)) {
          scheduleNotification(habit)
        }
      }
    })
  }

  const scheduleNotification = (habit: Habit) => {
    if ('Notification' in window && Notification.permission === 'granted' && habit.reminderTime) {
      const [hours, minutes] = habit.reminderTime.split(':').map(Number)
      const now = new Date()
      const scheduledTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes)

      if (scheduledTime > now) {
        const timeout = scheduledTime.getTime() - now.getTime()
        setTimeout(() => {
          new Notification('Habit Reminder', {
            body: `Time to complete: ${habit.name}`,
            icon: '/icon-192.png',
            badge: '/icon-192.png'
          })
        }, timeout)
      }
    }
  }

  const getTodayString = () => {
    return new Date().toISOString().split('T')[0]
  }

  const addHabit = () => {
    if (!newHabitName.trim()) return

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: newHabitName.trim(),
      color: newHabitColor,
      completedDates: [],
      reminderTime: null,
      reminderEnabled: false
    }

    setHabits([...habits, newHabit])
    setNewHabitName('')
    setNewHabitColor('#6366f1')
    setShowAddModal(false)
  }

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id))
  }

  const toggleHabit = (id: string) => {
    const today = getTodayString()
    setHabits(habits.map(habit => {
      if (habit.id === id) {
        const completed = habit.completedDates.includes(today)
        return {
          ...habit,
          completedDates: completed
            ? habit.completedDates.filter(d => d !== today)
            : [...habit.completedDates, today]
        }
      }
      return habit
    }))
  }

  const getCurrentStreak = (completedDates: string[]) => {
    if (completedDates.length === 0) return 0

    const sortedDates = [...completedDates].sort().reverse()
    let streak = 0
    const today = new Date()

    for (let i = 0; i < sortedDates.length; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(today.getDate() - i)
      const checkDateString = checkDate.toISOString().split('T')[0]

      if (sortedDates.includes(checkDateString)) {
        streak++
      } else {
        break
      }
    }

    return streak
  }

  const toggleReminder = (habitId: string) => {
    setHabits(habits.map(habit => {
      if (habit.id === habitId) {
        if (!habit.reminderEnabled && !habit.reminderTime) {
          return {
            ...habit,
            reminderTime: '09:00',
            reminderEnabled: true
          }
        }
        return {
          ...habit,
          reminderEnabled: !habit.reminderEnabled
        }
      }
      return habit
    }))
  }

  const updateReminderTime = (habitId: string, time: string) => {
    setHabits(habits.map(habit =>
      habit.id === habitId
        ? { ...habit, reminderTime: time }
        : habit
    ))
  }

  const isCompletedToday = (habit: Habit) => {
    return habit.completedDates.includes(getTodayString())
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-6 pb-8 rounded-b-3xl shadow-lg">
        <h1 className="text-3xl font-bold mb-2">Habit Tracker</h1>
        <p className="text-indigo-100">Build better habits, one day at a time</p>
      </div>

      {/* Habits List */}
      <div className="px-4 mt-6 space-y-4">
        {habits.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg mb-2">No habits yet</p>
            <p className="text-sm">Tap the + button to add your first habit</p>
          </div>
        ) : (
          habits.map(habit => (
            <div
              key={habit.id}
              className="bg-white rounded-2xl shadow-md p-4 transition-all"
              style={{ borderLeft: `4px solid ${habit.color}` }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{habit.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-medium text-gray-600">
                      {getCurrentStreak(habit.completedDates)} day streak
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleReminder(habit.id)}
                    className={`p-2 rounded-full transition-colors ${
                      habit.reminderEnabled
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {habit.reminderEnabled ? (
                      <Bell className="w-5 h-5" />
                    ) : (
                      <BellOff className="w-5 h-5" />
                    )}
                  </button>

                  <button
                    onClick={() => toggleHabit(habit.id)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                      isCompletedToday(habit)
                        ? 'bg-green-500 text-white scale-110'
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                    }`}
                  >
                    <Check className="w-6 h-6" strokeWidth={3} />
                  </button>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {habit.reminderEnabled && (
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100">
                  <span className="text-sm text-gray-600">Reminder:</span>
                  <input
                    type="time"
                    value={habit.reminderTime || '09:00'}
                    onChange={(e) => updateReminderTime(habit.id, e.target.value)}
                    className="text-sm px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              )}

              {/* Mini Calendar */}
              <div className="flex gap-1 mt-3 flex-wrap">
                {Array.from({ length: 7 }, (_, i) => {
                  const date = new Date()
                  date.setDate(date.getDate() - (6 - i))
                  const dateString = date.toISOString().split('T')[0]
                  const isCompleted = habit.completedDates.includes(dateString)

                  return (
                    <div
                      key={i}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {date.getDate()}
                    </div>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-r from-primary to-secondary text-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* Add Habit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-4 z-50">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md p-6 animate-slide-up">
            <h2 className="text-2xl font-bold mb-4">Add New Habit</h2>

            <input
              type="text"
              placeholder="Habit name"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addHabit()}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl mb-4 focus:outline-none focus:ring-2 focus:ring-primary"
              autoFocus
            />

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Choose a color
              </label>
              <div className="flex flex-wrap gap-2">
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={() => setNewHabitColor(color)}
                    className={`w-10 h-10 rounded-full transition-transform ${
                      newHabitColor === color ? 'scale-125 ring-2 ring-gray-400' : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setNewHabitName('')
                  setNewHabitColor('#6366f1')
                }}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addHabit}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-medium hover:opacity-90 transition-opacity"
              >
                Add Habit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
