'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { MoreVertical, Plus, Trash2 } from 'lucide-react';
import { databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';
import { List, Card, useBoardStore } from '@/store/boardStore';
import CardComponent from './Card';

export default function ListComponent({ list, index, boardId, onRefresh, removeListFromCurrentBoard, addCardToCurrentBoard, removeCardFromCurrentBoard }: { list: List; index: number; boardId?: string; onRefresh: () => void; removeListFromCurrentBoard?: (listId: string) => void; addCardToCurrentBoard?: (listId: string, card: Card) => void; removeCardFromCurrentBoard?: (listId: string, cardId: string) => void }) {
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState('');

  const { currentUser, currentBoard } = useBoardStore();

  const { setNodeRef, isOver } = useDroppable({
    id: list.$id,
  });

  const getListTheme = () => {
    const baseTheme = {
      base: 'bg-[#111111]/95 border border-white/10 text-white/80 shadow-[0_18px_40px_rgba(0,0,0,0.45)] backdrop-blur-sm',
      hover: 'ring-1 ring-white/15 shadow-[0_25px_55px_rgba(0,0,0,0.55)]',
      title: 'text-white',
      accentDot: 'bg-white/30',
      badge: 'bg-white/10 text-white/60',
      button: 'text-white/80 hover:bg-white/10 hover:text-white',
      menuButton: 'text-white/60 hover:text-white hover:bg-white/10',
      input: 'bg-white/5 text-white placeholder-white/40 border border-white/10 focus:ring-white/30 focus:border-white/40',
    };

    const title = list.title.toLowerCase();

    if (title.includes('yapıldı') || title.includes('done')) {
      return {
        ...baseTheme,
        accentDot: 'bg-emerald-400',
        badge: 'bg-emerald-400/15 text-emerald-100',
        button: 'text-emerald-100 hover:bg-emerald-400/10 hover:text-white',
        menuButton: 'text-emerald-100/80 hover:bg-emerald-400/10 hover:text-white',
      };
    }

    if (title.includes('yapılıyor') || title.includes('doing')) {
      return {
        ...baseTheme,
        accentDot: 'bg-amber-400',
        badge: 'bg-amber-400/20 text-amber-100',
        button: 'text-amber-100 hover:bg-amber-400/10 hover:text-white',
        menuButton: 'text-amber-100/90 hover:bg-amber-400/10 hover:text-white',
      };
    }

    if (title.includes('yapılacak') || title.includes('todo') || title.includes('to do')) {
      return {
        ...baseTheme,
        accentDot: 'bg-sky-400',
        badge: 'bg-sky-400/15 text-sky-100',
        button: 'text-sky-100 hover:bg-sky-400/10 hover:text-white',
        menuButton: 'text-sky-100/80 hover:bg-sky-400/10 hover:text-white',
      };
    }

    return baseTheme;
  };

  const translatedTitle = (() => {
    const normalized = list.title.trim().toLowerCase();
    if (normalized === 'to do' || normalized === 'todo') return 'Yapılacaklar';
    if (normalized === 'doing') return 'Yapılıyor';
    if (normalized === 'done') return 'Yapıldı';
    if (normalized === 'cancelled' || normalized === 'canceled') return 'İptal';
    return list.title;
  })();

  const isCompletedList = (() => {
    const normalized = list.title.trim().toLowerCase();
    return normalized.includes('yapıldı') || normalized.includes('done') || normalized.includes('tamam');
  })();

  const isCancelledList = (() => {
    const normalized = list.title.trim().toLowerCase();
    return (
      normalized.includes('iptal') ||
      normalized.includes('cancel') ||
      normalized.includes('durdur') ||
      translatedTitle.toLowerCase().includes('iptal')
    );
  })();

  const isDoneListTitle = (title: string) => {
    const normalized = title.trim().toLowerCase();
    return (
      normalized.includes('yapıldı') ||
      normalized.includes('done') ||
      normalized.includes('tamam')
    );
  };

  const theme = getListTheme();

  const badgeClasses = (() => {
    if (isCancelledList) return 'bg-rose-500/20 text-rose-100';
    if (isCompletedList) return 'bg-emerald-500/15 text-emerald-100';
    return theme.badge;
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

  const cancelCreateCard = () => {
    setIsCreatingCard(false);
    setCardTitle('');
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

  const sendCompletionAlert = async (cardTitle: string, targetListTitle: string) => {
    const boardIdForMessage = boardId || list.boardId || currentBoard?.$id;
    if (!boardIdForMessage || !DATABASE_ID || !COLLECTIONS.MESSAGES) return;

    try {
      await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.MESSAGES,
        generateId(),
        {
          boardId: boardIdForMessage,
          senderId: currentUser?.$id || 'system',
          senderName: currentUser?.name || 'Sistem',
          text: `${currentUser?.name || 'Bir üye'} "${cardTitle}" kartını "${targetListTitle}" listesine taşıdı. 🎉`,
          createdAt: new Date().toISOString(),
        }
      );
    } catch (error) {
      console.error('Completion alert error:', error);
    }
  };

  const updateCard = async (cardId: string, updates: Partial<Card>) => {
    try {
      const updateData: any = {};
      if (updates.title !== undefined) updateData.title = updates.title;
      if (updates.description !== undefined) updateData.description = updates.description;
      if (updates.listId !== undefined) updateData.listId = updates.listId;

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

  const moveCard = async (card: Card, targetListId: string) => {
    if (card.listId === targetListId) return;

    let targetListTitle =
      currentBoard?.lists.find((l) => l.$id === targetListId)?.title;

    if (!targetListTitle) {
      try {
        const targetListDoc: any = await databases.getDocument(
          DATABASE_ID,
          COLLECTIONS.LISTS,
          targetListId
        );
        targetListTitle = targetListDoc?.title;
      } catch (error) {
        console.error('Target list fetch error:', error);
      }
    }

    const shouldNotifyCompletion = !!(
      targetListTitle && isDoneListTitle(targetListTitle)
    );

    if (removeCardFromCurrentBoard) {
      removeCardFromCurrentBoard(card.listId, card.$id);
    }

    if (addCardToCurrentBoard) {
      addCardToCurrentBoard(targetListId, { ...card, listId: targetListId });
    }

    try {
      await databases.updateDocument(DATABASE_ID, COLLECTIONS.CARDS, card.$id, {
        listId: targetListId,
      });

      if (shouldNotifyCompletion && targetListTitle) {
        await sendCompletionAlert(card.title, targetListTitle);
      }
    } catch (error) {
      console.error('Error moving card:', error);
      onRefresh();
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`group relative rounded-3xl p-4 sm:p-5 min-w-[260px] sm:min-w-[290px] max-w-[290px] transition-all duration-200 ${theme.base} ${isOver ? theme.hover : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${theme.accentDot}`} aria-hidden />
            <h3 className={`text-lg font-semibold tracking-tight ${theme.title}`}>{translatedTitle}</h3>
            <span className={`inline-flex items-center gap-2 rounded-full px-2 py-0.5 text-[11px] font-medium leading-tight ${badgeClasses}`}>
              {list.cards?.length || 0}
            </span>
          </div>
          <p className="text-[11px] text-white/40 mt-1">{list.title !== translatedTitle ? list.title : ''}</p>
        </div>

        <button
          onClick={deleteList}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Sil
        </button>
      </div>

      <div className="space-y-3 relative z-10 min-h-[120px]">
        {list.cards?.map((card: Card, cardIndex: number) => (
          <CardComponent
            key={card.$id}
            card={card}
            index={cardIndex}
            isCompletedList={isCompletedList}
            isCancelledList={isCancelledList}
            onUpdate={updateCard}
            onDelete={deleteCard}
            onMove={moveCard}
          />
        ))}
      </div>

      {isCreatingCard ? (
        <div className="mt-4 relative z-10 space-y-3">
          <input
            type="text"
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && createCard()}
            autoFocus
            placeholder="Kart başlığı..."
            className={`w-full px-4 py-2.5 rounded-2xl text-sm transition focus:outline-none ${theme.input}`}
          />
          <div className="flex items-center gap-2">
            <button
              onClick={createCard}
              className="rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
            >
              Kaydet
            </button>
            <button
              onClick={cancelCreateCard}
              className="rounded-xl px-4 py-2 text-sm font-medium text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              İptal
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsCreatingCard(true)}
          className={`mt-4 w-full flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors ${theme.button}`}
        >
          <Plus className="w-4 h-4" />
          Kart Ekle
        </button>
      )}
    </motion.div>
  );
}