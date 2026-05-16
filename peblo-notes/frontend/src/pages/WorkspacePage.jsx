import { useEffect, useState } from 'react';
import useNotesStore from '../store/notesStore';
import NoteList from '../components/notes/NoteList';
import NoteEditor from '../components/notes/NoteEditor';
import SearchBar from '../components/notes/SearchBar';
import toast from 'react-hot-toast';
import { Plus, Archive } from 'lucide-react';
import './WorkspacePage.css';

export default function WorkspacePage() {
  const {
    notes, selectedNote, filters, isLoading,
    fetchNotes, createNote, setFilters,
  } = useNotesStore();

  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    fetchNotes().catch(() => toast.error('Failed to load notes'));
  }, [filters]);

  const handleNewNote = async () => {
    try {
      await createNote();
      toast.success('New note created');
    } catch {
      toast.error('Failed to create note');
    }
  };

  const handleToggleArchived = () => {
    const next = !showArchived;
    setShowArchived(next);
    setFilters({ archived: next });
  };

  return (
    <div className="workspace">
      {/* Left panel: note list */}
      <div className="workspace__panel workspace__panel--list">
        <div className="workspace__list-header">
          <div className="workspace__list-top">
            <h2 className="workspace__title">
              {showArchived ? 'Archive' : 'Notes'}
              <span className="workspace__count">{notes.length}</span>
            </h2>
            <div className="workspace__actions">
              <button
                className={`btn btn-ghost workspace__archive-btn ${showArchived ? 'active' : ''}`}
                onClick={handleToggleArchived}
                title={showArchived ? 'View active notes' : 'View archived notes'}
              >
                <Archive size={15} />
                {showArchived ? 'Active' : 'Archive'}
              </button>
              <button className="btn btn-primary workspace__new-btn" onClick={handleNewNote}>
                <Plus size={16} />
                New
              </button>
            </div>
          </div>
          <SearchBar />
        </div>

        <NoteList isLoading={isLoading} notes={notes} />
      </div>

      {/* Right panel: editor */}
      <div className="workspace__panel workspace__panel--editor">
        {selectedNote ? (
          <NoteEditor note={selectedNote} />
        ) : (
          <div className="workspace__empty-editor">
            <div className="workspace__empty-editor-inner">
              <span className="workspace__empty-star">✦</span>
              <h3>Select a note to edit</h3>
              <p>Choose a note from the list, or create a new one</p>
              <button className="btn btn-primary" onClick={handleNewNote}>
                <Plus size={16} /> New Note
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
