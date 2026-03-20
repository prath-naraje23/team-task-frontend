import { formatDistanceToNow } from 'date-fns';

const ACTION_CONFIG = {
  created_task:        { color: 'bg-blue-100 text-blue-600',    icon: '✚' },
  updated_task:        { color: 'bg-gray-100 text-gray-600',    icon: '✎' },
  changed_task_status: { color: 'bg-yellow-100 text-yellow-600', icon: '↻' },
  added_comment:       { color: 'bg-purple-100 text-purple-600', icon: '💬' },
  created_team:        { color: 'bg-indigo-100 text-indigo-600', icon: '⬡' },
  updated_team:        { color: 'bg-gray-100 text-gray-600',    icon: '✎' },
  joined_team:         { color: 'bg-green-100 text-green-600',  icon: '✓' },
};

function ActionIcon({ action }) {
  const cfg = ACTION_CONFIG[action] || { color: 'bg-gray-100 text-gray-600', icon: '•' };
  return (
    <div className={`w-8 h-8 rounded-full ${cfg.color} flex items-center justify-center text-sm font-bold flex-shrink-0`}>
      {cfg.icon}
    </div>
  );
}

export default function ActivityTimeline({ activities = [], loading = false }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-1.5 pt-1">
              <div className="h-3 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <svg className="w-10 h-10 mx-auto mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-sm">No activity yet.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex gap-3 relative">
            <ActionIcon action={activity.action} />
            <div className="flex-1 pt-1 min-w-0">
              {/* Use server-generated message if available, else fallback */}
              <p className="text-sm text-gray-800">
                {activity.message || `${activity.user?.username} performed ${activity.action?.replace(/_/g, ' ')}.`}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
