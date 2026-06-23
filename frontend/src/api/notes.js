import client from './client';

/**
 * List and search notes for the authenticated user.
 * @param {{ q?: string, tag?: string, limit?: number, offset?: number }} params
 * @returns {Promise<import('../types').PaginatedNotes>}
 */
export async function getNotes({ q, tag, limit = 20, offset = 0 } = {}) {
  const params = { limit, offset };
  if (q) params.q = q;
  if (tag) params.tag = tag;
  const response = await client.get('/api/notes', { params });
  return response.data;
}

/**
 * Get a single note by ID.
 * @param {string} id
 * @returns {Promise<import('../types').Note>}
 */
export async function getNote(id) {
  const response = await client.get(`/api/notes/${id}`);
  return response.data;
}

/**
 * Create a new note.
 * @param {Partial<import('../types').Note>} data
 * @returns {Promise<import('../types').Note>}
 */
export async function createNote(data) {
  const response = await client.post('/api/notes', data);
  return response.data;
}

/**
 * Update a note (partial update).
 * @param {string} id
 * @param {Partial<import('../types').Note>} data
 * @returns {Promise<import('../types').Note>}
 */
export async function updateNote(id, data) {
  const response = await client.patch(`/api/notes/${id}`, data);
  return response.data;
}

/**
 * Delete a note.
 * @param {string} id
 * @returns {Promise<void>}
 */
export async function deleteNote(id) {
  await client.delete(`/api/notes/${id}`);
}

/**
 * Get all notes that link to the given note.
 * @param {string} noteId
 * @returns {Promise<{ id: string, title: string }[]>}
 */
export async function getBacklinks(noteId) {
  const response = await client.get(`/api/notes/${noteId}/backlinks`);
  return response.data;
}

/**
 * Get the knowledge graph for the authenticated user.
 * @param {string} [activeNoteId]
 * @returns {Promise<import('../types').GraphData>}
 */
export async function getGraph(activeNoteId) {
  const params = {};
  if (activeNoteId) params.active_note_id = activeNoteId;
  const response = await client.get('/api/graph', { params });
  return response.data;
}

/**
 * Import notes from Markdown.
 * @param {string} markdown
 * @returns {Promise<{ imported: number, errors: string[] }>}
 */
export async function importNotes(markdown) {
  const response = await client.post('/api/notes/import', { markdown });
  return response.data;
}

/**
 * Export all notes as Markdown.
 * @returns {Promise<{ markdown: string }>}
 */
export async function exportNotes() {
  const response = await client.get('/api/notes/export');
  return response.data;
}
