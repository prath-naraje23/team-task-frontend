import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

export default function TeamCard({ team }) {
  const memberCount = team.members?.length || 0;
  const created = formatDistanceToNow(new Date(team.created_at), { addSuffix: true });

  return (
    <div className="card p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
          <span className="text-lg font-bold text-indigo-700">{team.name[0].toUpperCase()}</span>
        </div>
        <span className="text-xs text-gray-400">{created}</span>
      </div>

      <h3 className="font-semibold text-gray-900 text-base mb-1">{team.name}</h3>
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
        {team.description || 'No description provided.'}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2h5M12 12a4 4 0 100-8 4 4 0 000 8z" />
          </svg>
          <span>{memberCount} member{memberCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex gap-2">
          <Link href={`/teams/${team.id}/tasks`} className="btn-primary text-xs px-3 py-1.5">
            Tasks
          </Link>
          <Link href={`/teams/${team.id}`} className="btn-secondary text-xs px-3 py-1.5">
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
