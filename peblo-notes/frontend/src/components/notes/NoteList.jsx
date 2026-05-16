import { formatDistanceToNow } from 'date-fns';
import useNotesStore from '../../store/notesStore';
import './NoteList.css';

const NoteListSkeleton = () => (
  <div className="note-list__skeleton">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="note-list__skeleton-item">
        <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 12, width: '90%', marginBottom: 6 }} />
        <div className="skeleton" style={{ height: 12, width: '50%' }} />
      </div>
    ))}
  </div>
);

export default function NoteList({ notes, isLoading }) {
  const { selectedNote, fetchNote, setSelectedNote } = useNotesStore();

  const handleSelect = async (note) => {
    if (selectedNote?._id === note._id) return;
    try {
      await fetchNote(note._id);
    } catch {
      setSelectedNote(note);
    }
  };

  if (isLoading) return <NoteListSkeleton />;

  if (!notes.length) {
    return (
      <div className="note-list__empty">
        <p>No notes found</p>
      </div>
    );
  }

  return (
    <div className="note-list">
      {notes.map((note) => (
        <button
          key={note._id}
          className={`note-list__item ${selectedNote?._id === note._id ? 'active' : ''}`}
          onClick={() => handleSelect(note)}
        >
          <div className="note-list__item-title">
            {note.title || 'Untitled Note'}
          </div>

          {note.tags?.length > 0 && (
            <div className="note-list__item-tags">
              {note.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}

          <div className="note-list__item-meta">
            <span>{note.category || 'General'}</span>
            <span>
              {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
