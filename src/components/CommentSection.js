import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import api from '../lib/api';

export default function CommentSection({ task, onCommentAdded }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/api/tasks/${task.id}/comment/`, { text });
      onCommentAdded?.(data);
      setText('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to add comment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4">
      <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        Comments ({task.comments?.length || 0})
      </h4>

      <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
        {(task.comments || []).length === 0 ? (
          <p className="text-xs text-gray-400 italic">No comments yet.</p>
        ) : (
          task.comments.map((comment, i) => (
            <div key={i} className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-semibold text-indigo-700">
                  {comment.author?.username?.[0]?.toUpperCase() || '?'}
                </span>
              </div>
              <div className="flex-1 bg-gray-50 rounded-lg p-2.5">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-medium text-gray-700">{comment.author?.username}</span>
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{comment.text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 mb-2">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment..."
          className="input text-sm flex-1"
        />
        <button type="submit" disabled={loading || !text.trim()} className="btn-primary px-3">
          {loading ? '...' : 'Post'}
        </button>
      </form>
    </div>
  );
}
