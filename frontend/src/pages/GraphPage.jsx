import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import useNoteStore from '../stores/noteStore';
import { Layout } from '../components/layout/Layout';
import { GraphView } from '../components/graph/GraphView';

/**
 * Graph view page — full-width knowledge graph inside the Layout shell.
 */
export default function GraphPage() {
  const navigate = useNavigate();
  const selectedNoteId = useNoteStore((s) => s.selectedNoteId);
  const setSelectedNoteId = useNoteStore((s) => s.setSelectedNoteId);

  const handleSelectNote = useCallback(
    (noteId) => {
      setSelectedNoteId(noteId);
      navigate('/');
    },
    [setSelectedNoteId, navigate],
  );

  return (
    <Layout>
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-foreground">Knowledge Graph</h2>
          <span className="text-sm text-foreground-muted">
            Click a node to open the note
          </span>
        </div>

        <div className="min-h-[calc(100vh-12rem)] rounded-2xl border border-border bg-surface">
          <GraphView
            activeNoteId={selectedNoteId}
            onSelectNote={handleSelectNote}
          />
        </div>
      </div>
    </Layout>
  );
}
