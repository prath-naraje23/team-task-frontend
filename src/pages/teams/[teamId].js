import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../components/Layout';
import ActivityTimeline from '../../components/ActivityTimeline';
import InviteModal from '../../components/InviteModal';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

const POLL_INTERVAL_MS = 30_000; // 30-second polling for live timeline updates

export default function TeamDetail() {
  const router = useRouter();
  const { teamId } = router.query;
  const { user } = useAuth();

  const [team, setTeam] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(true);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [error, setError] = useState('');
  const pollRef = useRef(null);

  const isAdmin = user?.role === 'admin';

  const fetchTeam = useCallback(async () => {
    if (!teamId) return;
    try {
      const { data } = await api.get(`/api/teams/${teamId}/`);
      setTeam(data);
    } catch {
      setError('Team not found or access denied.');
    } finally {
      setLoadingTeam(false);
    }
  }, [teamId]);

  const fetchActivities = useCallback(async () => {
    if (!teamId) return;
    try {
      const { data } = await api.get(`/api/activities/?team=${teamId}&limit=30`);
      setActivities(data);
    } finally {
      setLoadingActivity(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchTeam();
    fetchActivities();
  }, [fetchTeam, fetchActivities]);

  // Poll activity timeline every 30 seconds for live updates
  useEffect(() => {
    if (!teamId) return;
    pollRef.current = setInterval(() => {
      fetchActivities();
    }, POLL_INTERVAL_MS);
    return () => clearInterval(pollRef.current);
  }, [teamId, fetchActivities]);

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Remove this member from the team?')) return;
    try {
      await api.delete(`/api/teams/${teamId}/members/${memberId}/`);
      setTeam((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== memberId),
      }));
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to remove member.');
    }
  };

  const isOwner = team && user && String(team.owner?.id) === String(user.id);

  if (loadingTeam) {
    return (
      <Layout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center py-20">
          <p className="text-red-500 mb-4">{error}</p>
          <Link href="/dashboard" className="btn-secondary">Back to Dashboard</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {showInvite && (
        <InviteModal teamId={teamId} onClose={() => setShowInvite(false)} />
      )}

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/dashboard" className="hover:text-indigo-600">Dashboard</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">{team?.name}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{team?.name}</h1>
          {team?.description && (
            <p className="text-gray-500 text-sm mt-1">{team.description}</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Only Admins can invite members */}
          {isAdmin && isOwner && (
            <button onClick={() => setShowInvite(true)} className="btn-secondary gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Invite
            </button>
          )}
          <Link href={`/teams/${teamId}/tasks`} className="btn-primary gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            View Tasks
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Members Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2h5M12 12a4 4 0 100-8 4 4 0 000 8z" />
              </svg>
              Members ({team?.members?.length || 0})
            </h2>
            <div className="space-y-2">
              {team?.members?.map((member) => (
                <div key={member.id} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                      <span className="text-sm font-semibold text-indigo-700">
                        {member.username?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5 flex-wrap">
                        {member.username}
                        {String(member.id) === String(team.owner?.id) && (
                          <span className="badge bg-indigo-100 text-indigo-600 text-xs">owner</span>
                        )}
                        {String(member.id) === String(user?.id) && (
                          <span className="badge bg-gray-100 text-gray-500 text-xs">you</span>
                        )}
                        <span className={`badge text-xs ${member.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-500'}`}>
                          {member.role}
                        </span>
                      </p>
                      <p className="text-xs text-gray-400">{member.email}</p>
                    </div>
                  </div>
                  {isOwner && String(member.id) !== String(user?.id) && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors"
                      title="Remove member"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            {isAdmin && isOwner && (
              <button
                onClick={() => setShowInvite(true)}
                className="mt-4 w-full btn-secondary text-sm py-2 border-dashed"
              >
                + Invite member
              </button>
            )}
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-3">Team Info</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Owner</dt>
                <dd className="font-medium text-gray-900">{team?.owner?.username}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Created</dt>
                <dd className="text-gray-700">
                  {team?.created_at ? new Date(team.created_at).toLocaleDateString() : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Activity Timeline — live via 30s polling */}
        <div className="lg:col-span-2">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Activity Timeline
              </h2>
              <span className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Live
              </span>
            </div>
            <ActivityTimeline activities={activities} loading={loadingActivity} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
