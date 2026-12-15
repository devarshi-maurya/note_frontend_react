import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { fetchNoteCount } from '../features/notes/notesSlice'
import { Icon } from './Icon'

export function NoteCountBadge() {
  const dispatch = useAppDispatch()
  const { totalCount, countStatus, countError } = useAppSelector((state) => state.notes)

  useEffect(() => {
    if (countStatus === 'idle') {
      void dispatch(fetchNoteCount())
    }
  }, [countStatus, dispatch])

  const label = countStatus === 'failed'
    ? 'Note count unavailable'
    : `${totalCount} ${totalCount === 1 ? 'note' : 'notes'}`

  return (
    <Link
      aria-label={label}
      className="note-count-badge"
      title={label}
      to="/notes"
    >
      <Icon name="note" />
      <span>Notes</span>
      <strong aria-live="polite" title={countError ?? undefined}>
        {countStatus === 'failed' ? '—' : countStatus === 'idle' || countStatus === 'loading' ? '…' : totalCount}
      </strong>
    </Link>
  )
}
