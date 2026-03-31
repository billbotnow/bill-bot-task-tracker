'use client';

import { Task, PRIORITY_COLORS } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onClick: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const progress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  return (
    <div
      onClick={onClick}
      className="p-4 bg-neutral-800/50 hover:bg-neutral-800 border border-neutral-700/50 rounded-lg cursor-pointer transition-all hover:border-neutral-600 group"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-white group-hover:text-blue-400 transition-colors line-clamp-2">
          {task.title}
        </h3>
        <span className={`w-2 h-2 rounded-full flex-shrink-0 mt-2 ${PRIORITY_COLORS[task.priority]}`} />
      </div>

      {task.description && (
        <p className="text-sm text-neutral-400 line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      {totalSubtasks > 0 && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span>Subtasks</span>
            <span>{completedSubtasks}/{totalSubtasks}</span>
          </div>
          <div className="h-1 bg-neutral-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        {task.assignedAgentName ? (
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-[10px] text-white font-bold">
              {task.assignedAgentName.charAt(0)}
            </div>
            <span className="text-xs text-neutral-400">{task.assignedAgentName}</span>
          </div>
        ) : (
          <span className="text-xs text-neutral-500">Unassigned</span>
        )}

        {task.dueDate && (
          <span className="text-xs text-neutral-500">
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        )}
      </div>

      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {task.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="px-2 py-0.5 text-[10px] bg-neutral-700/50 text-neutral-400 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
