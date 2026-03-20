import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../../components/Layout';
import TaskCard from '../../../components/TaskCard';
import TaskForm from '../../../components/TaskForm';
import CommentSection from '../../../components/CommentSection';
import api from '../../../lib/api';

// Requirement statuses: Pending / In Progress / Done
const STATUS_OPTIONS = [
  { value: '',           label: 'All Statuses' },
  { value: 'pending',    label: 'Pending' },
  { value: 'in_progress',label: 'In Progress' },
  { value: 'done',       label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: '',       label: 'All Priorities' },
  { value: 'low',    label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high',   label: 'High' },
];

const COLUMNS = [
  { key: 'pending',     label: 'Pending',     color: 'bg-gray-100 text-gray-700' },
  { key: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-700' },
  { key: 'done',        label: 'Done',        color: 'bg-green-100 text-green-700' },
];

export default function TasksPage() {
  const router = useRouter();
  const { teamId } = router.query;

  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', assigned_to_me: false });
  const [error, setError] = useState('');

  const fetchTeam = useCallback(async () => {
    if (!teamId) return;
    try {
      const { data } = await api.get(`/api/teams/${teamId}/`);
      setTeam(data);
    } catch {
      setError('Team not found.');
    }
  }, [teamId]);

  const fetchTasks = useCallback(async () => {
    if (!teamId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ team: teamId });
      if (filters.status) params.set('status', filters.status);
      if (filters.priority) params.set('priority', filters.priority);
      if (filters.assigned_to_me) params.set('assigned_to_me', 'true');
      const { data } = await api.get(`/api/tasks/?${params}`);
      setTasks(data);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [teamId, filters]);

  useEffect(() => { fetchTeam(); }, [fetchTeam]);
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const { data } = await api.patch(`/api/tasks/${taskId}/`, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? data : t)));
      if (selectedTask?.id === taskId) setSelectedTask(data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to update status.');
    }
  };

  const handleDelete = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/api/tasks/${taskId}/`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (selectedTask?.id === taskId) setSelectedTask(null);
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete task.');
    }
  };

  const handleTaskCreated = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleCommentAdded = (newComment) => {
    setSelectedTask((prev) => ({
      ...prev,
      comments: [...(prev.comments || []), newComment],
    }));
    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTask.id
          ? { ...t, comments: [...(t.comments || []), newComment] }
          : t
      )
    );
  };

  // Group tasks into columns, respecting active status filter
  const visibleColumns = filters.status
    ? COLUMNS.filter((c) => c.key === filters.status)
    : COLUMNS;

  const grouped = Object.fromEntries(
    COLUMNS.map((c) => [c.key, tasks.filter((t) => t.status === c.key)])
  );

  return (
    <Layout>
      {showForm && (
        <TaskForm
          teamId={teamId}
          members={team?.members || []}
          onSuccess={handleTaskCreated}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
            <Link href="/dashboard" className="hover:text-indigo-600">Dashboard</Link>
            <span>/</span>
            <Link href={`/teams/${teamId}`} className="hover:text-indigo-600">{team?.name || '...'}</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Tasks</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {team?.name ? `${team.name} — Tasks` : 'Tasks'}
          </h1>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <select
          value={filters.status}
          onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
          className="input w-auto text-sm"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => setFilters((p) => ({ ...p, priority: e.target.value }))}
          className="input w-auto text-sm"
        >
          {PRIORITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.assigned_to_me}
            onChange={(e) => setFilters((p) => ({ ...p, assigned_to_me: e.target.checked }))}
            className="accent-indigo-600 w-4 h-4"
          />
          Assigned to me
        </label>
        <span className="ml-auto text-xs text-gray-400">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''}
        </span>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 mb-4">{error}</div>
      )}

      <div className="flex gap-5 overflow-x-auto pb-4">
        {/* Kanban Columns */}
        <div className={`flex gap-5 min-w-0 flex-1 ${selectedTask ? 'lg:w-2/3' : 'w-full'}`}>
          {visibleColumns.map((col) => (
            <div key={col.key} className="flex-1 min-w-[260px]">
              <div className="flex items-center gap-2 mb-3">
                <span className={`badge ${col.color}`}>{col.label}</span>
                <span className="text-xs text-gray-400">{(grouped[col.key] || []).length}</span>
              </div>

              <div className="space-y-3">
                {loading ? (
                  [1, 2].map((i) => (
                    <div key={i} className="card p-4 animate-pulse space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-full" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  ))
                ) : (grouped[col.key] || []).length === 0 ? (
                  <div className="text-center py-8 text-gray-300 text-sm border-2 border-dashed border-gray-200 rounded-xl">
                    No tasks
                  </div>
                ) : (
                  (grouped[col.key] || []).map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDelete}
                      onClick={(t) => setSelectedTask(selectedTask?.id === t.id ? null : t)}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Task Detail Drawer */}
        {selectedTask && (
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="card p-5 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 text-sm">Task Detail</h3>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <h4 className="font-medium text-gray-900 mb-1">{selectedTask.title}</h4>
              {selectedTask.description && (
                <p className="text-sm text-gray-500 mb-3">{selectedTask.description}</p>
              )}

              <dl className="space-y-1.5 text-xs mb-4">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Status</dt>
                  <dd className="font-medium capitalize">{selectedTask.status.replace('_', ' ')}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Priority</dt>
                  <dd className="font-medium capitalize">{selectedTask.priority}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Assigned to</dt>
                  <dd className="font-medium">{selectedTask.assigned_to?.username || '—'}</dd>
                </div>
                {selectedTask.due_date && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Due</dt>
                    <dd className="font-medium">{new Date(selectedTask.due_date).toLocaleDateString()}</dd>
                  </div>
                )}
              </dl>

              <div className="border-t border-gray-100 pt-4">
                <CommentSection
                  task={selectedTask}
                  onCommentAdded={handleCommentAdded}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
