import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Icon } from '../components/Icon'
import { Input } from '../components/Input'
import {
  clearMutationError,
  createNote as createNoteThunk,
  deleteNote as deleteNoteThunk,
  fetchNoteCount,
  fetchNotes,
  updateNote as updateNoteThunk,
} from '../features/notes/notesSlice'
import type { Note, NoteInput } from '../features/notes/types'

const NOTES_QUERY = { take: 100, skip: 0 }
const NOTES_PER_PAGE = 6

function getErrorMessage(error: unknown) {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object') {
    if ('data' in error && error.data && typeof error.data === 'object' && 'message' in error.data) {
      const message = error.data.message
      if (Array.isArray(message)) return message.join(' ')
      if (typeof message === 'string') return message
    }
    if ('error' in error && typeof error.error === 'string') return error.error
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

export function NotesPage() {
  const dispatch = useAppDispatch()
  const {
    items: notes,
    totalCount,
    notesStatus,
    notesError,
    mutationError,
    createStatus,
    updateStatus,
    deleteStatus,
    countStatus,
  } = useAppSelector((state) => state.notes)
  const [actionError, setActionError] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [editing, setEditing] = useState<Note | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<NoteInput>({ title: '', content: '' })
  const error = actionError || mutationError || (notesStatus === 'failed' ? notesError : '')
  const isLoading = (notesStatus === 'idle' || notesStatus === 'loading') && notes.length === 0
  const saving = createStatus === 'loading' || updateStatus === 'loading'

  useEffect(() => {
    if (notesStatus === 'idle') {
      void dispatch(fetchNotes(NOTES_QUERY))
    }
  }, [dispatch, notesStatus])

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 1000)
    return () => window.clearTimeout(timeoutId)
  }, [search])

  const visibleNotes = useMemo(() => {
    const query = debouncedSearch.trim().toLocaleLowerCase()
    if (!query) return notes
    return notes.filter((note) =>
      `${note.title} ${note.content}`.toLocaleLowerCase().includes(query),
    )
  }, [debouncedSearch, notes])

  const hasSearch = Boolean(debouncedSearch.trim())
  const pageCount = Math.ceil(visibleNotes.length / NOTES_PER_PAGE)
  const page = Math.min(currentPage, Math.max(pageCount, 1))
  const pageNotes = visibleNotes.slice((page - 1) * NOTES_PER_PAGE, page * NOTES_PER_PAGE)

  function openCreateForm() {
    setEditing(null)
    setForm({ title: '', content: '' })
    setActionError('')
    dispatch(clearMutationError())
    setShowForm(true)
  }

  function openEditForm(note: Note) {
    setEditing(note)
    setForm({ title: note.title, content: note.content })
    setActionError('')
    dispatch(clearMutationError())
    setShowForm(true)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setActionError('')
    try {
      if (editing) {
        await dispatch(updateNoteThunk({ id: editing.id, input: form })).unwrap()
        void dispatch(fetchNotes(NOTES_QUERY))
      } else {
        await dispatch(createNoteThunk(form)).unwrap()
        void dispatch(fetchNotes(NOTES_QUERY))
        void dispatch(fetchNoteCount())
        setCurrentPage(1)
      }
      setShowForm(false)
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    }
  }

  async function handleDelete(note: Note) {
    if (!window.confirm(`Delete “${note.title}”? This cannot be undone.`)) return
    setActionError('')
    try {
      await dispatch(deleteNoteThunk(note.id)).unwrap()
      void dispatch(fetchNotes(NOTES_QUERY))
      void dispatch(fetchNoteCount())
    } catch (requestError) {
      setActionError(getErrorMessage(requestError))
    }
  }

  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Your personal space</p>
          <h1>My notes</h1>
          <p className="page-description">A home for the ideas you want to keep close.</p>
        </div>
        <button className="button" type="button" onClick={openCreateForm}>
          <Icon name="plus" /> New note
        </button>
      </div>

      {error && <div className="alert" role="alert">{error}</div>}

      <div className="notes-toolbar">
        <span className="note-count">
          {hasSearch
            ? `${visibleNotes.length} matching ${visibleNotes.length === 1 ? 'note' : 'notes'}`
            : countStatus === 'idle' || countStatus === 'loading'
              ? 'Loading note count…'
              : `${totalCount} ${totalCount === 1 ? 'note' : 'notes'}`}
        </span>
        <label className="search-field">
          <Icon name="search" />
          <Input
            aria-label="Search notes"
            onChange={(event) => {
              setSearch(event.target.value)
              setCurrentPage(1)
            }}
            placeholder="Search your notes"
            type="search"
            value={search}
          />
        </label>
      </div>

      {isLoading ? (
        <div className="loading-state"><span className="loading-spinner" aria-label="Loading notes" /></div>
      ) : visibleNotes.length > 0 ? (
        <section className="notes-grid" aria-label="Your notes">
          {pageNotes.map((note) => (
            <article className="note-card" key={note.id}>
              <div className="note-card-top">
                <span className="note-date">{formatDate(note.updatedAt || note.createdAt)}</span>
                <div className="note-actions">
                  <button className="icon-button" type="button" aria-label={`Edit ${note.title}`} onClick={() => openEditForm(note)}>
                    <Icon name="edit" />
                  </button>
                  <button className="icon-button danger" type="button" aria-label={`Delete ${note.title}`} disabled={deleteStatus === 'loading'} onClick={() => void handleDelete(note)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </div>
              <h2>{note.title}</h2>
              <p>{note.content}</p>
              <div className="note-card-footer"><Icon name="calendar" /> Updated {formatDate(note.updatedAt || note.createdAt)}</div>
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state">
          <div>
            <div className="empty-state-icon"><Icon name={hasSearch ? 'search' : 'note'} /></div>
            <h2>{hasSearch ? 'No notes found' : 'Your page is still blank'}</h2>
            <p>{hasSearch ? 'Try another search term.' : 'Create your first note and make this space yours.'}</p>
          </div>
        </section>
      )}

      {!isLoading && pageCount > 1 && (
        <nav className="notes-pagination" aria-label="Notes pagination">
          <span className="pagination-status">Page {page} of {pageCount}</span>
          <div className="pagination-actions">
            <button
              className="button button-secondary"
              type="button"
              disabled={page === 1}
              onClick={() => setCurrentPage(page - 1)}
            >
              Previous
            </button>
            <button
              className="button button-secondary"
              type="button"
              disabled={page === pageCount}
              onClick={() => setCurrentPage(page + 1)}
            >
              Next
            </button>
          </div>
        </nav>
      )}

      {showForm && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setShowForm(false)
        }}>
          <section aria-labelledby="note-form-title" aria-modal="true" className="modal" role="dialog">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">{editing ? 'Keep it up to date' : 'Get it out of your head'}</p>
                <h2 id="note-form-title">{editing ? 'Edit note' : 'New note'}</h2>
              </div>
              <button className="icon-button" type="button" aria-label="Close" disabled={saving} onClick={() => setShowForm(false)}>
                <Icon name="close" />
              </button>
            </div>
            {error && <div className="alert" role="alert">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="note-title">Title</label>
                <Input
                  autoFocus
                  className="form-control"
                  id="note-title"
                  maxLength={160}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  placeholder="Give this note a name"
                  required
                  value={form.title}
                />
              </div>
              <div className="form-field">
                <label htmlFor="note-content">Your note</label>
                <textarea
                  className="form-control"
                  id="note-content"
                  onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
                  placeholder="Start writing…"
                  required
                  value={form.content}
                />
              </div>
              <div className="modal-actions">
                <button className="button button-secondary" disabled={saving} onClick={() => setShowForm(false)} type="button">Cancel</button>
                <button className="button" disabled={saving} type="submit">{saving ? 'Saving…' : editing ? 'Save changes' : 'Create note'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}
