import api from './axios'
import type { Note, NoteCountResponse, NoteInput, NotesQuery } from '../features/notes/types'

export async function getNotes(query: NotesQuery) {
  const { data } = await api.get<Note[]>('/note/all', { params: query })
  return data
}

export async function getNoteCount() {
  const { data } = await api.get<NoteCountResponse>('/note/count')
  return data
}

export async function createNote(input: NoteInput) {
  const { data } = await api.post<Note>('/note/create', input)
  return data
}

export async function updateNote(id: number, input: NoteInput) {
  const { data } = await api.patch<Note>(`/note/${id}`, input)
  return data
}

export async function deleteNote(id: number) {
  await api.delete(`/note/${id}`)
}
