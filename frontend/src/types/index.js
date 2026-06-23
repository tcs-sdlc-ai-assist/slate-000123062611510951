/**
 * @typedef {{ id: string, name: string, email: string, theme: string }} User
 */

/**
 * @typedef {{ type: 'text'|'heading'|'list'|'code'|'quote', text: string }} Block
 */

/**
 * @typedef {{
 *   id: string,
 *   title: string,
 *   blocks: Block[],
 *   tags: string[],
 *   links: string[],
 *   pinned: boolean,
 *   updatedAt: string,
 *   createdAt: string
 * }} Note
 */

/**
 * @typedef {{
 *   items: Note[],
 *   total: number,
 *   limit: number,
 *   offset: number
 * }} PaginatedNotes
 */

/**
 * @typedef {{
 *   nodes: { id: string, title: string }[],
 *   edges: { source: string, target: string }[]
 * }} GraphData
 */

export default {};
