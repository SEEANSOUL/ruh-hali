'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { MoreVertical, Plus, Trash2 } from 'lucide-react';
import { databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';
import { List, Card } from '@/store/boardStore';
import CardComponent from './Card';

export default function ListComponent({ list, index }: { list: List; index: number }) {
  const [showMenu, setShowMenu] = useState(false);
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({
    id: list.$id,
  });

  const createCard = async () => {
    if (!cardTitle.trim()) return;

    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.CARDS, generateId(), {
        listId: list.$id,
        title: cardTitle,
        labels: [],
        checklists: [],
        assignedUsers: [],
        createdAt: new Date().toISOString(),
      });
      setCardTitle('');
      setIsCreatingCard(false);
      window.location.reload();
    } catch (error) {
      console.error('Error creating card:', error);
    }
  };

  const deleteList = async () => {
    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTIONS.LISTS, list.$id);
      window.location.reload();
    } catch (error) {
      console.error('Error deleting list:', error);
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`bg-gray-100 rounded-lg p-4 min-w-[280px] max-w-[280px] ${isOver ? 'bg-blue-50' : ''}`}
    >
      {/* List Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">{list.title}</h3>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-200 rounded transition"
          >
            <MoreVertical className="w-4 h-4 text-gray-600" />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
              <button
                onClick={deleteList}
                className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-50 flex items-center gap-2 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
                Listeyi Sil
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cards */}
      <div className={`space-y-2 min-h-[100px]`}>
        {list.cards?.map((card: Card, cardIndex: number) => (
          <CardComponent key={card.$id} card={card} index={cardIndex} />
        ))}
      </div>

      {/* Create Card */}
      {isCreatingCard ? (
        <div className="mt-3">
          <input
            type="text"
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            onBlur={createCard}
            onKeyPress={(e) => e.key === 'Enter' && createCard()}
            autoFocus
            placeholder="Kart başlığı..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
      ) : (
        <button
          onClick={() => setIsCreatingCard(true)}
          className="mt-3 w-full flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Kart Ekle
        </button>
      )}
    </motion.div>
  );
}