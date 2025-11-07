'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { MoreVertical, Plus, Trash2 } from 'lucide-react';
import { databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';
import { List, Card } from '@/store/boardStore';
import CardComponent from './Card';

export default function ListComponent({ list, index, boardId, onRefresh, removeListFromCurrentBoard, addCardToCurrentBoard, removeCardFromCurrentBoard }: { list: List; index: number; boardId?: string; onRefresh: () => void; removeListFromCurrentBoard?: (listId: string) => void; addCardToCurrentBoard?: (listId: string, card: Card) => void; removeCardFromCurrentBoard?: (listId: string, cardId: string) => void }) {
  const [showMenu, setShowMenu] = useState(false);
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({
    id: list.$id,
  });

  const getListTheme = () => {
    const baseTheme = {
      base: 'bg-[#2f2f2f]/95 border border-white/10 text-white/70 shadow-[0_12px_28px_rgba(0,0,0,0.35)] backdrop-blur-md',
      hover: 'ring-1 ring-white/25 shadow-[0_18px_36px_rgba(0,0,0,0.45)]',
      title: 'text-white',
      accent: 'bg-white/10',
      badge: 'bg-white/10 text-white/60',
      button: 'text-white/70 hover:bg-white/10 hover:text-white',
      menu: 'bg-[#232323] border border-white/10 text-white/80',
      menuButton: 'text-white/50 hover:text-white hover:bg-white/10',
      input: 'bg-[#232323] text-white placeholder-white/40 border border-white/10 focus:ring-white/30 focus:border-white/40',
    };

    const title = list.title.toLowerCase();

    if (title.includes('yapıldı') || title.includes('done')) {
      return {
        ...baseTheme,
        accent: 'bg-emerald-400/60',
        badge: 'bg-emerald-400/15 text-emerald-100',
        button: 'text-emerald-100 hover:bg-emerald-400/10 hover:text-white',
        menuButton: 'text-emerald-100/80 hover:bg-emerald-400/10 hover:text-white',
      };
    }

    if (title.includes('yapılıyor') || title.includes('doing')) {
      return {
        ...baseTheme,
        accent: 'bg-amber-400/70',
        badge: 'bg-amber-400/20 text-amber-100',
        button: 'text-amber-100 hover:bg-amber-400/10 hover:text-white',
        menuButton: 'text-amber-100/90 hover:bg-amber-400/10 hover:text-white',
      };
    }

    if (title.includes('yapılacak') || title.includes('todo') || title.includes('to do')) {
      return {
        ...baseTheme,
        accent: 'bg-sky-400/70',
        badge: 'bg-sky-400/15 text-sky-100',
        button: 'text-sky-100 hover:bg-sky-400/10 hover:text-white',
        menuButton: 'text-sky-100/80 hover:bg-sky-400/10 hover:text-white',
      };
    }

    return baseTheme;
  };

  const theme = getListTheme();

  const translatedTitle = (() => {
    const normalized = list.title.trim().toLowerCase();
    if (normalized === 'to do' || normalized === 'todo') return 'Yapılacaklar';
    if (normalized === 'doing') return 'Yapılıyor';
    if (normalized === 'done') return 'Yapıldı';
    return list.title;
  })();

  const createCard = async () => {
    if (!cardTitle.trim()) return;

    const cardId = generateId();
    const newCard: Card = {
      $id: cardId,
      listId: list.$id,
      title: cardTitle,
      labels: [],
      checklists: [],
      assignedUsers: [],
      createdAt: new Date().toISOString(),
    };

    if (addCardToCurrentBoard) {
      addCardToCurrentBoard(list.$id, newCard);
    }
    setCardTitle('');
    setIsCreatingCard(false);

    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.CARDS, cardId, {
        listId: list.$id,
        title: cardTitle,
        labels: JSON.stringify([]),
        checklists: JSON.stringify([]),
        assignedUsers: [],
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error creating card:', error);
      onRefresh();
    }
  };

  const deleteList = async () => {
    if (removeListFromCurrentBoard) {
      removeListFromCurrentBoard(list.$id);
    }

    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTIONS.LISTS, list.$id);
    } catch (error) {
      console.error('Error deleting list:', error);
      onRefresh();
    }
  };

  const updateCard = async (cardId: string, updates: Partial<Card>) => {
    try {
      const updateData: any = {};
      if (updates.title !== undefined) updateData.title = updates.title;
      if (updates.description !== undefined) updateData.description = updates.description;

      await databases.updateDocument(DATABASE_ID, COLLECTIONS.CARDS, cardId, updateData);
      onRefresh();
    } catch (error) {
      console.error('Error updating card:', error);
    }
  };

  const deleteCard = async (cardId: string) => {
    if (removeCardFromCurrentBoard) {
      removeCardFromCurrentBoard(list.$id, cardId);
    }

    try {
      await databases.deleteDocument(DATABASE_ID, COLLECTIONS.CARDS, cardId);
    } catch (error) {
      console.error('Error deleting card:', error);
      onRefresh();
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`group relative overflow-hidden rounded-3xl p-4 sm:p-5 min-w-[240px] sm:min-w-[300px] max-w-[300px] transition-all duration-200 ${theme.base} ${isOver ? theme.hover : ''}`}
    >
      <div className={`absolute inset-x-4 sm:inset-x-5 top-4 sm:top-5 h-1 rounded-full ${theme.accent}`} aria-hidden />

      <div className="flex items-start justify-between mb-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <h3 className={`text-lg font-semibold tracking-tight ${theme.title}`}>{translatedTitle}</h3>
            <span className={`inline-flex items-center gap-2 px-2 py-0.5 rounded-full text-[11px] font-medium leading-tight ${theme.badge}`}>
              {list.cards?.length || 0}
            </span>
          </div>
          <p className="text-[11px] text-white/40 mt-1">{list.title !== translatedTitle ? list.title : ''}</p>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className={`p-2 rounded-full transition-colors ${theme.menuButton}`}
            aria-label="Liste seçenekleri"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className={`absolute right-0 mt-2 w-44 rounded-2xl shadow-lg backdrop-blur-sm overflow-hidden ${theme.menu}`}>
              <button
                onClick={deleteList}
                className="w-full text-left px-4 py-3 text-sm flex items-center gap-2 hover:bg-white/5"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
                <span>Listeyi Sil</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3 relative z-10 min-h-[120px]">
        {list.cards?.map((card: Card, cardIndex: number) => (
          <CardComponent
            key={card.$id}
            card={card}
            index={cardIndex}
            onUpdate={updateCard}
            onDelete={deleteCard}
          />
        ))}
      </div>

      {isCreatingCard ? (
        <div className="mt-4 relative z-10">
          <input
            type="text"
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            onBlur={createCard}
            onKeyPress={(e) => e.key === 'Enter' && createCard()}
            autoFocus
            placeholder="Kart başlığı..."
            className={`w-full px-4 py-2.5 rounded-2xl text-sm transition focus:outline-none ${theme.input}`}
          />
        </div>
      ) : (
        <button
          onClick={() => setIsCreatingCard(true)}
          className={`mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors ${theme.button}`}
        >
          <Plus className="w-4 h-4" />
          Kart Ekle
        </button>
      )}
    </motion.div>
  );
}