export interface Note {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface NoteInput {
  title: string
  content: string
}

export interface NoteCountResponse {
  count: number
}

export interface NotesQuery {
  take: number
  skip: number
}
