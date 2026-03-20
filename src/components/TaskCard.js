import { formatDistanceToNow } from 'date-fns';

const STATUS_STYLES = {
  pending:     'bg-gray-100 text-gray-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  done:        'bg-green-100 text-green-700',
};

const STATUS_LABELS = {
  pending:     'Pending',
  in_progress: 'In Progress',
  done:        'Done',
};

const PRIORITY_STYLES = {
  low:    'bg-blue-100 text-blue-700',
  medium: 'bg-orange-100 text-orange-700',
  high:   'bg-red-100 text-red-700',
};

export default function TaskCard({ task, onStatusChange, onDelete, onClick }) {
  const created = formatDistanceToNow(new Date(task.created_at), { addSuffix: true });

  return (
    <div
      className="card p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => onClick?.(task)}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-medium text-gray-900 text-sm leading-snug flex-1">{task.title}</h4>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete?.(task.id); }}
          className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
          title="Delete task"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {task.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className={`badge ${STATUS_STYLES[task.status] || STATUS_STYLES.pending}`}>
          {STATUS_LABELS[task.status] || task.status}
        </span>
        <span className={`badge ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium}`}>
          {task.priority}
        </span>
      </div>

      {task.assigned_to && (
        <div className="flex items-center gap-1.5 mb-3 text-xs text-gray-500">
          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center">
            <span className="text-indigo-700 font-medium text-xs">
              {task.assigned_to.username?.[0]?.toUpperCase()}
            </span>
          </div>
          <span>{task.assigned_to.username}</span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{created}</span>
        <select
          value={task.status}
          onChange={(e) => { e.stopPropagation(); onStatusChange?.(task.id, e.target.value); }}
          onClick={(e) => e.stopPropagation()}
          className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {task.comments?.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 flex items-center gap-1 text-xs text-gray-400">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>{task.comments.length} comment{task.comments.length !== 1 ? 's' : ''}</span>
        </div>
      )}
    </div>
  );
}
