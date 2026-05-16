import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { formatDistanceToNow, format } from 'date-fns';
import { Sparkles, Tag, Clock, User, ArrowLeft, Loader2 } from 'lucide-react';
import api from '../services/api';
import './SharedNotePage.css';

export default function SharedNotePage() {
  const { shareId } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/shared/${shareId}`)
      .then(({ data }) => setNote(data.note))
      .catch((err) => setError(err.response?.data?.error || 'Note not found'))
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) {
    return (
      <div className="shared-page shared-page--loading">
        <Loader2 size={32} className="animate-spin" />
        <p>Loading note…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shared-page shared-page--error">
        <div className="shared-error">
          <span className="shared-error__star">✦</span>
          <h2>Note not available</h2>
          <p>{error}</p>
          <Link to="/login" className="btn btn-primary">
            <ArrowLeft size={14} /> Go to Peblo Notes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="shared-page">
      <div className="shared-page__deco" aria-hidden="true">
        <div className="shared-page__deco-circle shared-page__deco-circle--1" />
        <div className="shared-page__deco-circle shared-page__deco-circle--2" />
      </div>

      <div className="shared-nav">
        <div className="shared-nav__brand">
          <span>✦</span>
          <span>Peblo Notes</span>
        </div>
        <Link to="/login" className="btn btn-ghost shared-nav__cta">
          Open app →
        </Link>
      </div>

      <article className="shared-article">
        {/* Header */}
        <header className="shared-article__header">
          <div className="shared-article__category">{note.category || 'General'}</div>
          <h1 className="shared-article__title">{note.title}</h1>

          <div className="shared-article__meta">
            <span className="shared-meta-item">
              <User size={13} />
              {note.authorName}
            </span>
            <span className="shared-meta-item">
              <Clock size={13} />
              Updated {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
            </span>
            {note.wordCount > 0 && (
              <span className="shared-meta-item">
                ~{note.wordCount} words
              </span>
            )}
          </div>

          {note.tags?.length > 0 && (
            <div className="shared-article__tags">
              <Tag size={13} />
              {note.tags.map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}
        </header>

        {/* AI Summary */}
        {note.aiSummary && (
          <div className="shared-ai-panel">
            <div className="shared-ai-panel__header">
              <Sparkles size={15} />
              <span>AI Summary</span>
            </div>
            <div className="shared-ai-panel__body">
              {note.aiSummary.suggestedTitle && (
                <div className="shared-ai-section">
                  <span className="shared-ai-label">Suggested Title</span>
                  <p className="shared-ai-title-text">{note.aiSummary.suggestedTitle}</p>
                </div>
              )}
              {note.aiSummary.summary && (
                <div className="shared-ai-section">
                  <span className="shared-ai-label">Summary</span>
                  <p className="shared-ai-summary">{note.aiSummary.summary}</p>
                </div>
              )}
              {note.aiSummary.actionItems?.length > 0 && (
                <div className="shared-ai-section">
                  <span className="shared-ai-label">Action Items</span>
                  <ul className="shared-ai-actions">
                    {note.aiSummary.actionItems.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="shared-article__content note-content">
          {note.content || <em style={{ color: 'var(--text-muted)' }}>No content.</em>}
        </div>

        {/* Footer */}
        <footer className="shared-article__footer">
          <p>Shared via <strong>Peblo Notes</strong> · {format(new Date(note.createdAt), 'MMMM d, yyyy')}</p>
          <Link to="/signup" className="btn btn-accent">
            Create your own workspace →
          </Link>
        </footer>
      </article>
    </div>
  );
}
