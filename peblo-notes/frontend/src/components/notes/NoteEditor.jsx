import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Save, Trash2, Archive, ArchiveRestore, Share2, Sparkles,
  X, Copy, Check, Tag, Loader2, Globe, Lock, ChevronDown, ChevronUp,
} from 'lucide-react';
import useNotesStore from '../../store/notesStore';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import './NoteEditor.css';

const CATEGORIES = ['General', 'Work', 'Personal', 'Study', 'Ideas', 'Projects', 'Meetings'];

export default function NoteEditor({ note }) {
  const { updateNote, deleteNote, generateSummary, shareNote, unshareNote, isSaving, isGenerating } = useNotesStore();

  const [title, setTitle] = useState(note.title || '');
  const [content, setContent] = useState(note.content || '');
  const [tags, setTags] = useState(note.tags || []);
  const [category, setCategory] = useState(note.category || 'General');
  const [tagInput, setTagInput] = useState('');
  const [showAI, setShowAI] = useState(!!note.aiSummary);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState(
    note.isPublic && note.shareId
      ? `${window.location.origin}/shared/${note.shareId}`
      : null
  );

  const saveTimer = useRef(null);
  const isFirstRender = useRef(true);

  // Sync note prop changes
  useEffect(() => {
    setTitle(note.title || '');
    setContent(note.content || '');
    setTags(note.tags || []);
    setCategory(note.category || 'General');
    setShowAI(!!note.aiSummary);
    setShareUrl(
      note.isPublic && note.shareId
        ? `${window.location.origin}/shared/${note.shareId}`
        : null
    );
    isFirstRender.current = true;
  }, [note._id]);

  // Auto-save with debounce
  const scheduleAutoSave = useCallback((newTitle, newContent, newTags, newCategory) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      try {
        await updateNote(note._id, {
          title: newTitle,
          content: newContent,
          tags: newTags,
          category: newCategory,
        });
      } catch {
        // silently fail on autosave
      }
    }, 1200);
  }, [note._id]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    scheduleAutoSave(title, content, tags, category);
  }, [title, content, tags, category]);

  const handleManualSave = async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    try {
      await updateNote(note._id, { title, content, tags, category });
      toast.success('Note saved');
    } catch {
      toast.error('Failed to save note');
    }
  };

  const handleAddTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase().replace(/[,\s]+/g, '-');
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleDelete = async () => {
    if (!confirm('Delete this note permanently?')) return;
    try {
      await deleteNote(note._id);
      toast.success('Note deleted');
    } catch {
      toast.error('Failed to delete note');
    }
  };

  const handleArchive = async () => {
    const newArchived = !note.isArchived;
    try {
      await updateNote(note._id, { isArchived: newArchived });
      toast.success(newArchived ? 'Note archived' : 'Note restored');
    } catch {
      toast.error('Failed to update note');
    }
  };

  const handleGenerateSummary = async () => {
    try {
      await generateSummary(note._id);
      setShowAI(true);
      toast.success('AI summary generated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate summary');
    }
  };

  const handleShare = async () => {
    if (note.isPublic && shareUrl) {
      try {
        await unshareNote(note._id);
        setShareUrl(null);
        toast.success('Note is now private');
      } catch {
        toast.error('Failed to update sharing');
      }
      return;
    }
    try {
      const data = await shareNote(note._id);
      const url = `${window.location.origin}/shared/${data.shareId}`;
      setShareUrl(url);
      toast.success('Share link created!');
    } catch {
      toast.error('Failed to share note');
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Link copied!');
  };

  return (
    <div className="note-editor">
      {/* Toolbar */}
      <div className="note-editor__toolbar">
        <div className="note-editor__toolbar-left">
          <span className="note-editor__save-status">
            {isSaving ? (
              <><Loader2 size={12} className="animate-spin" /> Saving…</>
            ) : (
              <span className="note-editor__saved">Auto-saved</span>
            )}
          </span>
          <span className="note-editor__meta">
            Updated {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
          </span>
        </div>

        <div className="note-editor__toolbar-right">
          <button
            className={`btn btn-ghost note-editor__tool-btn ${isGenerating ? 'loading' : ''}`}
            onClick={handleGenerateSummary}
            disabled={isGenerating}
            title="Generate AI summary"
          >
            {isGenerating
              ? <><Loader2 size={14} className="animate-spin" /> Generating…</>
              : <><Sparkles size={14} /> AI Summary</>
            }
          </button>

          <button
            className={`btn btn-ghost note-editor__tool-btn ${note.isPublic ? 'shared' : ''}`}
            onClick={handleShare}
            title={note.isPublic ? 'Make private' : 'Share note'}
          >
            {note.isPublic ? <><Lock size={14} /> Private</> : <><Share2 size={14} /> Share</>}
          </button>

          <button
            className="btn btn-ghost note-editor__tool-btn"
            onClick={handleArchive}
            title={note.isArchived ? 'Restore note' : 'Archive note'}
          >
            {note.isArchived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
          </button>

          <button
            className="btn btn-ghost note-editor__tool-btn"
            onClick={handleManualSave}
            title="Save now"
          >
            <Save size={14} />
          </button>

          <button
            className="btn btn-danger note-editor__tool-btn"
            onClick={handleDelete}
            title="Delete note"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Share banner */}
      {shareUrl && (
        <div className="note-editor__share-banner">
          <Globe size={14} />
          <span>Public link:</span>
          <code className="note-editor__share-url">{shareUrl}</code>
          <button className="btn btn-ghost note-editor__copy-btn" onClick={handleCopyLink}>
            {copied ? <><Check size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
          </button>
        </div>
      )}

      {/* Main editable area */}
      <div className="note-editor__body">
        {/* Title */}
        <input
          className="note-editor__title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title…"
        />

        {/* Meta row */}
        <div className="note-editor__meta-row">
          <select
            className="note-editor__category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Tags */}
          <div className="note-editor__tags-row">
            <Tag size={13} className="note-editor__tag-icon" />
            <div className="note-editor__tags">
              {tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                  <button
                    className="note-editor__tag-remove"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
              <input
                className="note-editor__tag-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tag…"
              />
            </div>
          </div>
        </div>

        {/* Content textarea */}
        <textarea
          className="note-editor__content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing your note…

You can use this space for anything — meeting notes, ideas, plans, or research.
Click 'AI Summary' in the toolbar to generate a smart summary, extract action items, and get a suggested title."
        />
      </div>

      {/* AI Summary Panel */}
      {note.aiSummary && (
        <div className="note-editor__ai-panel">
          <button
            className="note-editor__ai-toggle"
            onClick={() => setShowAI(!showAI)}
          >
            <Sparkles size={14} />
            <span>AI Summary</span>
            {showAI ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span className="note-editor__ai-date">
              {formatDistanceToNow(new Date(note.aiSummary.generatedAt), { addSuffix: true })}
            </span>
          </button>

          {showAI && (
            <div className="note-editor__ai-content animate-fadeIn">
              {note.aiSummary.suggestedTitle && (
                <div className="note-editor__ai-section">
                  <h4 className="note-editor__ai-label">Suggested Title</h4>
                  <p className="note-editor__ai-suggested-title">
                    {note.aiSummary.suggestedTitle}
                  </p>
                </div>
              )}

              {note.aiSummary.summary && (
                <div className="note-editor__ai-section">
                  <h4 className="note-editor__ai-label">Summary</h4>
                  <p className="note-editor__ai-summary">{note.aiSummary.summary}</p>
                </div>
              )}

              {note.aiSummary.actionItems?.length > 0 && (
                <div className="note-editor__ai-section">
                  <h4 className="note-editor__ai-label">Action Items</h4>
                  <ul className="note-editor__ai-actions">
                    {note.aiSummary.actionItems.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
