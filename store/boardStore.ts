import { create } from 'zustand';
import { ID } from 'appwrite';

export interface User {
  $id: string;
  name: string;
  email: string;
}

export interface Label {
  id: string;
  text: string;
  color: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Card {
  $id: string;
  listId: string;
  title: string;
  description?: string;
  dueDate?: string;
  labels: Label[];
  checklists: ChecklistItem[];
  assignedUsers: string[];
  attachments?: string[];
  createdAt: string;
}

export interface List {
  $id: string;
  boardId: string;
  title: string;
  order: number;
  cards: Card[];
}

export interface Board {
  $id: string;
  name: string;
  owner: string;
  members: string[];
  lists: List[];
  createdAt: string;
}

interface BoardState {
  currentUser: User | null;
  boards: Board[];
  currentBoard: Board | null;
  isLoading: boolean;
  error: string | null;
  
  // Auth actions
  setUser: (user: User | null) => void;
  
  // Board actions
  setBoards: (boards: Board[]) => void;
  addBoard: (board: Board) => void;
  updateBoard: (boardId: string, updates: Partial<Board>) => void;
  deleteBoard: (boardId: string) => void;
  
  // Current board actions
  setCurrentBoard: (board: Board | null) => void;
  
  // Loading states
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  currentUser: null,
  boards: [],
  currentBoard: null,
  isLoading: false,
  error: null,

  setUser: (user) => set({ currentUser: user }),
  
  setBoards: (boards) => set({ boards }),
  addBoard: (board) => set((state) => ({ boards: [...state.boards, board] })),
  updateBoard: (boardId, updates) =>
    set((state) => ({
      boards: state.boards.map((board) =>
        board.$id === boardId ? { ...board, ...updates } : board
      ),
      currentBoard:
        state.currentBoard?.$id === boardId ? { ...state.currentBoard, ...updates } : state.currentBoard,
    })),
  deleteBoard: (boardId) =>
    set((state) => ({
      boards: state.boards.filter((board) => board.$id !== boardId),
      currentBoard: state.currentBoard?.$id === boardId ? null : state.currentBoard,
    })),
  
  setCurrentBoard: (board) => set({ currentBoard: board }),
  
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
