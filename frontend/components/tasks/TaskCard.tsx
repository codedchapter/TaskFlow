'use client'

import { useState } from 'react'
import { Task, TaskStatus, TaskPriority } from '@/lib/api'
import { Pencil, Trash2, Calendar, Flag } from 'lucide-react'

type TaskCardProps = {
  task: Task
  onStatusChange: (taskId: number, newStatus: TaskStatus) => void
  onEdit: () => void
  onDelete: () => void
  onSave: (updates: any) => void
  onCancel: () => void
  isEditing: boolean
}

export default function TaskCard({
  task,
  onStatusChange,
  onEdit,
  onDelete,
  onSave,
  onCancel,
  isEditing
}: TaskCardProps) {
  const [editTitle, setEditTitle] = useState(task.title)
  const [editDescription, setEditDescription] = useState(task.description || '')
  const [editPriority, setEditPriority] = useState<TaskPriority>(task.priority)
  const [editDueDate, setEditDueDate] = useState(task.due_date ? task.due_date.split('T')[0] : '')

  return (
    <div className="rounded-lg border border-foreground/10 p-4">
      {isEditing ? (
        <div>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full rounded border px-3 py-2"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full rounded border px-3 py-2 mt-2"
            rows={2}
          />
          <select
            value={editPriority}
            onChange={(e) => setEditPriority(e.target.value as TaskPriority)}
            className="w-full rounded border px-3 py-2 mt-2"
          >
            <option value="low">🔵 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <input
            type="date"
            value={editDueDate}
            onChange={(e) => setEditDueDate(e.target.value)}
            className="w-full rounded border px-3 py-2 mt-2"
          />
          <div className="flex gap-2 mt-2">
            <button onClick={() => onSave({
              title: editTitle,
              description: editDescription,
              priority: editPriority,
              due_date: editDueDate || null
            })}>
              Save
            </button>
            <button onClick={onCancel}>Cancel</button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-start gap-2">
            <div className="mt-1">
              {getPriorityIcon(task.priority)}
            </div>
            <div className="flex-1">
              <h3 className={`font-semibold ${task.status === 'done' ? 'line-through text-foreground/50' : ''}`}>
                {task.title}
              </h3>
              {task.description && (
                <p className={`mt-1 text-sm ${task.status === 'done' ? 'text-foreground/30 line-through' : 'text-foreground/60'}`}>
                  {task.description}
                </p>
              )}
              {task.due_date && (
                <p className={`mt-1 text-xs flex items-center ${
                  formatDueDate(task.due_date) === 'Overdue'
                    ? 'text-rose-500 font-medium'
                    : formatDueDate(task.due_date) === 'Today'
                    ? 'text-amber-500 font-medium'
                    : 'text-foreground/50'
                }`}>
                  <Calendar size={12} className="mr-1" />
                  {formatDueDate(task.due_date)}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <select
              value={task.status}
              onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
              className={`rounded border px-2 py-1 text-sm ${getStatusColor(task.status)}`}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
            <button
              onClick={onEdit}
              className="flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium text-blue-500 transition-colors hover:bg-blue-500/10"
            >
              <Pencil size={14} />
              Edit
            </button>
            <button
              onClick={onDelete}
              className="flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function getPriorityIcon(priority: TaskPriority) {
  switch (priority) {
    case 'high':
      return <Flag size={14} className="text-rose-500 fill-rose-500" />
    case 'medium':
      return <Flag size={14} className="text-amber-500 fill-amber-500" />
    case 'low':
      return <Flag size={14} className="text-blue-500 fill-blue-500" />
    default:
      return <Flag size={14} className="text-amber-500 fill-amber-500" />
  }
}

function getStatusColor(status: TaskStatus): string {
  switch (status) {
    case 'todo': return 'bg-foreground/10 text-foreground'
    case 'in_progress': return 'bg-blue-500/10 text-blue-500'
    case 'review': return 'bg-yellow-500/10 text-yellow-500'
    case 'done': return 'bg-green-500/10 text-green-500'
    default: return 'bg-foreground/10 text-foreground'
  }
}

function formatDueDate(dateString: string | null): string | null {
  if (!dateString) return null
  const date = new Date(dateString)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const diffTime = date.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays < 0) return 'Overdue'
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Tomorrow'
  if (diffDays <= 7) return `In ${diffDays} days`

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
