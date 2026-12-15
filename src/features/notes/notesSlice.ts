import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'
import {
  createNote as createNoteRequest,
  deleteNote as deleteNoteRequest,
  getNoteCount as getNoteCountRequest,
  getNotes as getNotesRequest,
  updateNote as updateNoteRequest,
} from '../../services/notes'
import type { Note, NoteCountResponse, NoteInput, NotesQuery } from './types'

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface NotesState {
  items: Note[]
  totalCount: number
  notesStatus: RequestStatus
  countStatus: RequestStatus
  createStatus: RequestStatus
  updateStatus: RequestStatus
  deleteStatus: RequestStatus
  notesError: string | null
  countError: string | null
  mutationError: string | null
  notesRequestId: string | null
  countRequestId: string | null
}

const initialState: NotesState = {
  items: [],
  totalCount: 0,
  notesStatus: 'idle',
  countStatus: 'idle',
  createStatus: 'idle',
  updateStatus: 'idle',
  deleteStatus: 'idle',
  notesError: null,
  countError: null,
  mutationError: null,
  notesRequestId: null,
  countRequestId: null,
}

function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return message.join(' ')
    if (message) return message
    if (error.request) return 'Could not reach the server. Check that the API is running and try again.'
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

export const fetchNotes = createAsyncThunk<Note[], NotesQuery, { rejectValue: string }>(
  'notes/fetchNotes',
  async (query, { rejectWithValue }) => {
    try {
      return await getNotesRequest(query)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error))
    }
  },
)

export const fetchNoteCount = createAsyncThunk<NoteCountResponse, void, { rejectValue: string }>(
  'notes/fetchNoteCount',
  async (_, { rejectWithValue }) => {
    try {
      return await getNoteCountRequest()
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error))
    }
  },
)

export const createNote = createAsyncThunk<Note, NoteInput, { rejectValue: string }>(
  'notes/createNote',
  async (input, { rejectWithValue }) => {
    try {
      return await createNoteRequest(input)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error))
    }
  },
)

export const updateNote = createAsyncThunk<
  Note,
  { id: number; input: NoteInput },
  { rejectValue: string }
>(
  'notes/updateNote',
  async ({ id, input }, { rejectWithValue }) => {
    try {
      return await updateNoteRequest(id, input)
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error))
    }
  },
)

export const deleteNote = createAsyncThunk<number, number, { rejectValue: string }>(
  'notes/deleteNote',
  async (id, { rejectWithValue }) => {
    try {
      await deleteNoteRequest(id)
      return id
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error))
    }
  },
)

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    clearNotesState: () => initialState,
    clearMutationError: (state) => {
      state.mutationError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotes.pending, (state, action) => {
        state.notesStatus = 'loading'
        state.notesError = null
        state.notesRequestId = action.meta.requestId
      })
      .addCase(fetchNotes.fulfilled, (state, action) => {
        if (state.notesRequestId !== action.meta.requestId) return
        state.items = action.payload
        state.notesStatus = 'succeeded'
        state.notesRequestId = null
      })
      .addCase(fetchNotes.rejected, (state, action) => {
        if (state.notesRequestId !== action.meta.requestId) return
        state.notesStatus = 'failed'
        state.notesError = action.payload ?? action.error.message ?? 'Could not load notes.'
        state.notesRequestId = null
      })
      .addCase(fetchNoteCount.pending, (state, action) => {
        state.countStatus = 'loading'
        state.countError = null
        state.countRequestId = action.meta.requestId
      })
      .addCase(fetchNoteCount.fulfilled, (state, action) => {
        if (state.countRequestId !== action.meta.requestId) return
        state.totalCount = action.payload.count
        state.countStatus = 'succeeded'
        state.countRequestId = null
      })
      .addCase(fetchNoteCount.rejected, (state, action) => {
        if (state.countRequestId !== action.meta.requestId) return
        state.countStatus = 'failed'
        state.countError = action.payload ?? action.error.message ?? 'Could not load note count.'
        state.countRequestId = null
      })
      .addCase(createNote.pending, (state) => {
        state.createStatus = 'loading'
        state.mutationError = null
      })
      .addCase(createNote.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
        state.totalCount += 1
        state.createStatus = 'succeeded'
        state.notesRequestId = null
        state.countRequestId = null
      })
      .addCase(createNote.rejected, (state, action) => {
        state.createStatus = 'failed'
        state.mutationError = action.payload ?? action.error.message ?? 'Could not create note.'
      })
      .addCase(updateNote.pending, (state) => {
        state.updateStatus = 'loading'
        state.mutationError = null
      })
      .addCase(updateNote.fulfilled, (state, action) => {
        state.items = state.items.map((note) =>
          note.id === action.payload.id ? action.payload : note,
        )
        state.updateStatus = 'succeeded'
        state.notesRequestId = null
      })
      .addCase(updateNote.rejected, (state, action) => {
        state.updateStatus = 'failed'
        state.mutationError = action.payload ?? action.error.message ?? 'Could not update note.'
      })
      .addCase(deleteNote.pending, (state) => {
        state.deleteStatus = 'loading'
        state.mutationError = null
      })
      .addCase(deleteNote.fulfilled, (state, action) => {
        state.items = state.items.filter((note) => note.id !== action.payload)
        state.totalCount = Math.max(0, state.totalCount - 1)
        state.deleteStatus = 'succeeded'
        state.notesRequestId = null
        state.countRequestId = null
      })
      .addCase(deleteNote.rejected, (state, action) => {
        state.deleteStatus = 'failed'
        state.mutationError = action.payload ?? action.error.message ?? 'Could not delete note.'
      })
  },
})

export const { clearMutationError, clearNotesState } = notesSlice.actions
export default notesSlice.reducer
