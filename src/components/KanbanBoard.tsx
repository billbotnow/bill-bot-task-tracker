'use client';

import { useState, useEffect } from 'react';
import { Task, TaskStatus, STATUS_ORDER, STATUS_LABELS, BoardId } from '@/lib/types';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';

interface KanbanBoardProps {
  boardId?: BoardId;
}

export default function KanbanBoard({ boardId = 'general' }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      const url = boardId ? `/api/tasks?board=${boardId}` : '/api/tasks';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // Refresh every 30 seconds
    const interval = setInterval(fetchTasks, 30000);
    return () => clearInterval(interval);
  }, [boardId]);

  const handleUpdateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (res.ok) {
        const updatedTask = await res.json();
        setTasks(tasks.map(t => t.id === id ? updatedTask : t));
        if (selectedTask?.id === id) {
          setSelectedTask(updatedTask);
        }
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleCreateTask = async () => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boardId,
          title: 'New Task',
          description: '',
          status: 'backlog',
          priority: 'medium'
        })
      });

      if (res.ok) {
        const newTask = await res.json();
        setTasks([...tasks, newTask]);
        setSelectedTask(newTask);
        setIsModalOpen(true);
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTasks(tasks.filter(t => t.id !== id));
        setIsModalOpen(false);
        setSelectedTask(null);
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const getTasksByStatus = (status: TaskStatus) => {
    return tasks.filter(t => t.status === status);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_ORDER.map(status => (
          <div
            key={status}
            className="flex-shrink-0 w-72 bg-neutral-900/50 rounded-xl border border-neutral-800"
          >
            <div className="p-4 border-b border-neutral-800">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-neutral-300">
                  {STATUS_LABELS[status]}
                </h2>
                <span className="px-2 py-0.5 text-xs bg-neutral-800 text-neutral-400 rounded-full">
                  {getTasksByStatus(status).length}
                </span>
              </div>
            </div>

            <div className="p-2 space-y-2 min-h-[200px] max-h-[calc(100vh-280px)] overflow-y-auto">
              {getTasksByStatus(status).map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onUpdate={handleUpdateTask}
                  onClick={() => {
                    setSelectedTask(task);
                    setIsModalOpen(true);
                  }}
                />
              ))}

              {status === 'backlog' && (
                <button
                  onClick={handleCreateTask}
                  className="w-full p-3 text-sm text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800/50 rounded-lg border border-dashed border-neutral-700 hover:border-neutral-600 transition-colors"
                >
                  + Add Task
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTask(null);
          }}
          onUpdate={handleUpdateTask}
          onDelete={handleDeleteTask}
        />
      )}
    </>
  );
}
