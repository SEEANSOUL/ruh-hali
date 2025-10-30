'use client';

import { useEffect, useState } from 'react';
import { DndContext, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Plus, Settings, Users, LogOut } from 'lucide-react';
import { account, databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';
import { useBoardStore, List, Card } from '@/store/boardStore';
import ListComponent from './List';
import CreateBoardModal from './CreateBoardModal';

export default function Board({ boardId }: { boardId: string }) {
  const { currentUser, currentBoard, setCurrentBoard, setUser } = useBoardStore();
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  useEffect(() => {
    fetchBoard();
  }, [boardId]);

  const fetchBoard = async () => {
    try {
      const board = await databases.getDocument(DATABASE_ID, COLLECTIONS.BOARDS, boardId);
      const { Query } = await import('appwrite');
      const lists = await databases.listDocuments(DATABASE_ID, COLLECTIONS.LISTS, [
        Query.equal('boardId', boardId)
      ]);

      const listsWithCards = await Promise.all(
        lists.documents.map(async (list) => {
          const { Query } = await import('appwrite');
          const cards = await databases.listDocuments(DATABASE_ID, COLLECTIONS.CARDS, [
            Query.equal('listId', list.$id)
          ]);
          return { ...list, cards: cards.documents };
        })
      );

      setCurrentBoard({ ...board, lists: listsWithCards });
    } catch (error) {
      console.error('Error fetching board:', error);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;
    if (active.id === over.id) return;

    const cardId = active.id as string;
    const newListId = over.id as string;

    try {
      // Update card's listId
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.CARDS,
        cardId,
        { listId: newListId }
      );
      
      // Refetch board to update UI
      fetchBoard();
    } catch (error) {
      console.error('Error updating card:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await account.deleteSessions();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!currentBoard) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-800">{currentBoard.name}</h1>
          <div className="flex items-center gap-2 text-gray-600">
            <Users className="w-5 h-5" />
            <span className="text-sm">{currentBoard.members?.length || 1} üye</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateBoard(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            <Plus className="w-4 h-4" />
            Yeni Tahta
          </button>
          
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
            <span className="text-sm text-gray-700">{currentUser?.name}</span>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
            title="Çıkış Yap"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Board Content */}
      <div className="p-6 overflow-x-auto">
        <DndContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4">
            {currentBoard.lists?.map((list: List, index: number) => (
              <ListComponent key={list.$id} list={list} index={index} boardId={boardId} />
            ))}
            
            {/* Add List Button */}
            <div className="min-w-[280px] h-fit">
              <CreateListButton boardId={boardId} />
            </div>
          </div>
        </DndContext>
      </div>

      {showCreateBoard && <CreateBoardModal onClose={() => setShowCreateBoard(false)} />}
    </div>
  );
}

function CreateListButton({ boardId }: { boardId: string }) {
  const [isCreating, setIsCreating] = useState(false);
  const [listTitle, setListTitle] = useState('');

  const createList = async () => {
    if (!listTitle.trim()) return;

    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.LISTS, generateId(), {
        boardId,
        title: listTitle,
        order: Date.now(),
      });
      setListTitle('');
      setIsCreating(false);
      window.location.reload();
    } catch (error) {
      console.error('Error creating list:', error);
    }
  };

  if (isCreating) {
    return (
      <div className="bg-white rounded-lg p-4 shadow-md min-w-[280px]">
        <input
          type="text"
          value={listTitle}
          onChange={(e) => setListTitle(e.target.value)}
          onBlur={createList}
          onKeyPress={(e) => e.key === 'Enter' && createList()}
          autoFocus
          placeholder="Liste başlığı..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsCreating(true)}
      className="bg-gray-200 hover:bg-gray-300 rounded-lg px-4 py-3 min-w-[280px] text-left text-gray-700 font-medium transition"
    >
      + Yeni Liste Ekle
    </button>
  );
}