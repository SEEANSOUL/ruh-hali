'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Plus, Settings, Users, LogOut, Share2, Link2, MessageCircle, Mail, ArrowLeft } from 'lucide-react';
import { account, databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';
import { useBoardStore, List, Card, Board as BoardModel } from '@/store/boardStore';
import ListComponent from './List';
import CardComponent from './Card';
import CreateBoardModal from './CreateBoardModal';
import ChatWidget from './ChatWidget';

export default function Board({ boardId }: { boardId: string }) {
  const router = useRouter();
  const { currentUser, currentBoard, setCurrentBoard, setUser, addListToCurrentBoard, removeListFromCurrentBoard, addCardToCurrentBoard, removeCardFromCurrentBoard } = useBoardStore();
  const isDoneListTitle = (title: string) => {
    const normalized = title.trim().toLowerCase();
    return (
      normalized.includes('yapıldı') ||
      normalized.includes('done') ||
      normalized.includes('tamam')
    );
  };

  const sendCompletionAlert = async (cardTitle: string, listTitle: string) => {
    if (!DATABASE_ID || !COLLECTIONS.MESSAGES) return;
    try {
      await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.MESSAGES,
        generateId(),
        {
          boardId,
          senderId: currentUser?.$id || 'system',
          senderName: currentUser?.name || 'Sistem',
          text: `${currentUser?.name || 'Bir üye'} "${cardTitle}" kartını "${listTitle}" listesine taşıdı. 🎉`,
          createdAt: new Date().toISOString(),
        }
      );
    } catch (error) {
      console.error('Completion alert error:', error);
    }
  };
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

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
        lists.documents.map(async (list: any) => {
          const { Query } = await import('appwrite');
          const cards = await databases.listDocuments(DATABASE_ID, COLLECTIONS.CARDS, [
            Query.equal('listId', list.$id)
          ]);

          const cardsWithData = cards.documents.map((card: any) => ({
            ...card,
            labels: card.labels ? JSON.parse(card.labels) : [],
            checklists: card.checklists ? JSON.parse(card.checklists) : [],
            assignedUsers: card.assignedUsers || [],
          })) as Card[];

          return {
            ...list,
            cards: cardsWithData,
          } as unknown as List;
        })
      );

      const formattedBoard: BoardModel = {
        $id: board.$id,
        name: board.name,
        owner: board.owner,
        members: board.members || [],
        shareToken: board.shareToken,
        lists: listsWithCards,
        createdAt: board.createdAt || board.$createdAt,
      };

      setCurrentBoard(formattedBoard);
    } catch (error) {
      console.error('Error fetching board:', error);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    // Find the card being dragged
    const card = currentBoard?.lists
      .flatMap(list => list.cards)
      .find(c => c.$id === active.id);
    setActiveCard(card || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveCard(null);

    if (!over) return;
    if (active.id === over.id) return;

    const cardId = active.id as string;
    const newListId = over.id as string;

    const movedCard = currentBoard?.lists
      .flatMap((list) => list.cards)
      .find((c) => c.$id === cardId);
    const targetList = currentBoard?.lists.find((list) => list.$id === newListId);
    const originList = currentBoard?.lists.find((list) => list.cards.some((c) => c.$id === cardId));
    const shouldNotifyCompletion =
      !!(
        movedCard &&
        targetList &&
        originList &&
        originList.$id !== targetList.$id &&
        isDoneListTitle(targetList.title)
      );

    // Optimistic UI update - update state immediately
    if (currentBoard) {
      const updatedLists = currentBoard.lists.map(list => {
        // First, find the card being moved
        if (list.cards.some(card => card.$id === cardId)) {
          // Remove card from old list
          return { ...list, cards: list.cards.filter(c => c.$id !== cardId) };
        }
        return list;
      }).map(list => {
        // Then add it to the new list
        if (list.$id === newListId) {
          const card = currentBoard.lists
            .flatMap(l => l.cards)
            .find(c => c.$id === cardId);
          if (card) {
            return { ...list, cards: [...list.cards, { ...card, listId: newListId }] };
          }
        }
        return list;
      });
      
      setCurrentBoard({ ...currentBoard, lists: updatedLists });
    }

    try {
      // Update card's listId in backend
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.CARDS,
        cardId,
        { listId: newListId }
      );

      if (shouldNotifyCompletion && movedCard && targetList) {
        await sendCompletionAlert(movedCard.title, targetList.title);
      }
    } catch (error) {
      console.error('Error updating card:', error);
      // Revert on error
      fetchBoard();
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

  const getInviteUrl = async () => {
    if (!currentBoard) {
      return null;
    }

    let shareToken = currentBoard.shareToken;

    if (!shareToken) {
      try {
        shareToken = generateId();
        await databases.updateDocument(DATABASE_ID, COLLECTIONS.BOARDS, currentBoard.$id, {
          shareToken,
        });
        setCurrentBoard({ ...currentBoard, shareToken });
      } catch (error) {
        console.error('Share token create error:', error);
        alert('Davetiye bağlantısı oluşturulamadı. Lütfen tekrar deneyin.');
        return null;
      }
    }

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${baseUrl}/invite/${shareToken}`;
  };

  const handleCopyInvite = async () => {
    const inviteUrl = await getInviteUrl();
    if (!inviteUrl) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
        setCopiedInvite(true);
        setShareMenuOpen(false);
        setTimeout(() => setCopiedInvite(false), 2000);
      } else {
        prompt('Bu bağlantıyı kopyalayın:', inviteUrl);
      }
    } catch (error) {
      console.error('Clipboard error:', error);
      prompt('Kopyalama başarısız oldu, bağlantıyı manuel kopyalayın:', inviteUrl);
    }
  };

  const handleShareWhatsApp = async () => {
    const inviteUrl = await getInviteUrl();
    if (!inviteUrl) return;

    const text = encodeURIComponent(`Seni "${currentBoard?.name}" tahtasına davet ediyorum. Bağlan: ${inviteUrl}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
    setShareMenuOpen(false);
  };

  const handleShareEmail = async () => {
    const inviteUrl = await getInviteUrl();
    if (!inviteUrl) return;

    const subject = encodeURIComponent(`${currentUser?.name || 'Bir kullanıcı'} seni "${currentBoard?.name}" tahtasına davet ediyor`);
    const body = encodeURIComponent(`Merhaba,

${currentUser?.name || 'Bir kullanıcı'} seni "${currentBoard?.name}" adlı tahta üzerinde birlikte çalışmaya davet ediyor.

Katılmak için bu bağlantıyı tıkla:
${inviteUrl}

Görüşmek üzere!`);

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    setShareMenuOpen(false);
  };

  if (!currentBoard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070707]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-white/20 border-t-transparent"></div>
          <p className="font-medium text-white/70">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070707] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-[#0d0d0d]/95 px-4 py-4 sm:px-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-3 relative w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Tahtalara dön
            </button>
            <button
              onClick={() => setShareMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
              title="Paylaşım seçeneklerini aç"
            >
              <Share2 className="w-4 h-4" />
              Paylaş
            </button>
          </div>

          {shareMenuOpen && (
            <div className="absolute top-12 left-0 z-20 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#151515] shadow-[0_18px_45px_rgba(0,0,0,0.55)] sm:w-56">
              <button
                onClick={handleCopyInvite}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
              >
                <Link2 className="w-4 h-4" />
                <span>{copiedInvite ? 'Bağlantı kopyalandı' : 'Bağlantıyı kopyala'}</span>
              </button>
              <button
                onClick={handleShareWhatsApp}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp ile gönder</span>
              </button>
              <button
                onClick={handleShareEmail}
                className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
              >
                <Mail className="w-4 h-4 text-[#f97316]" />
                <span>E-posta gönder</span>
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <h1 className="break-words text-2xl font-bold text-white leading-tight">{currentBoard.name}</h1>
            <div className="flex items-center gap-2 text-sm text-white/70">
              <Users className="w-4 h-4" />
              <span>{currentBoard.members?.length || 1} üye</span>
            </div>
          </div>
        </div>
        
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:justify-end">
          <HeaderCreateListButton boardId={boardId} onRefresh={fetchBoard} addListToCurrentBoard={addListToCurrentBoard} />
          
          <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white/80">
            <span>{currentUser?.name}</span>
          </div>
          
          <button
            onClick={handleLogout}
            className="rounded-full p-2 text-white/70 transition hover:bg-white/15"
            title="Çıkış Yap"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Board Content */}
      <div className="overflow-x-auto px-3 py-6 sm:px-6">
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 pb-4">
            {currentBoard.lists?.map((list: List, index: number) => (
              <ListComponent key={list.$id} list={list} index={index} boardId={boardId} onRefresh={fetchBoard} removeListFromCurrentBoard={removeListFromCurrentBoard} addCardToCurrentBoard={addCardToCurrentBoard} removeCardFromCurrentBoard={removeCardFromCurrentBoard} />
            ))}
            
            {/* Add List Button */}
            <div className="h-fit min-w-[260px] sm:min-w-[280px]">
              <CreateListButton boardId={boardId} onRefresh={fetchBoard} addListToCurrentBoard={addListToCurrentBoard} />
            </div>
          </div>
          <DragOverlay>
            {activeCard ? (
              <div className="rotate-6 opacity-90">
                <CardComponent 
                  card={activeCard} 
                  index={0}
                  onUpdate={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {showCreateBoard && <CreateBoardModal onClose={() => setShowCreateBoard(false)} />}
      <ChatWidget boardId={boardId} />
    </div>
  );
}

function HeaderCreateListButton({ boardId, onRefresh, addListToCurrentBoard }: { boardId: string; onRefresh: () => void; addListToCurrentBoard: (list: List) => void }) {
  const [isCreating, setIsCreating] = useState(false);
  const [listTitle, setListTitle] = useState('');

  const createList = async () => {
    if (!listTitle.trim()) return;

    const listId = generateId();
    const newList: List = {
      $id: listId,
      boardId,
      title: listTitle,
      order: Date.now(),
      cards: [],
    };

    // Optimistic update
    addListToCurrentBoard(newList);
    setListTitle('');
    setIsCreating(false);

    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.LISTS, listId, {
        boardId,
        title: listTitle,
        order: Date.now(),
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error creating list:', error);
      // Revert on error
      onRefresh();
    }
  };

  if (isCreating) {
     return (
       <div className="relative">
         <input
           type="text"
           value={listTitle}
           onChange={(e) => setListTitle(e.target.value)}
           onBlur={createList}
           onKeyPress={(e) => e.key === 'Enter' && createList()}
           autoFocus
           placeholder="Liste başlığı..."
           className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/30 sm:w-48"
         />
       </div>
     );
   }
 
   return (
     <button
       onClick={() => setIsCreating(true)}
       className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/25 sm:w-auto"
     >
       <Plus className="w-4 h-4" />
       Yeni Liste Ekle
     </button>
   );
 }

function CreateListButton({ boardId, onRefresh, addListToCurrentBoard }: { boardId: string; onRefresh: () => void; addListToCurrentBoard: (list: List) => void }) {
  const [isCreating, setIsCreating] = useState(false);
  const [listTitle, setListTitle] = useState('');

  const createList = async () => {
    if (!listTitle.trim()) return;

    const listId = generateId();
    const newList: List = {
      $id: listId,
      boardId,
      title: listTitle,
      order: Date.now(),
      cards: [],
    };

    // Optimistic update
    addListToCurrentBoard(newList);
    setListTitle('');
    setIsCreating(false);

    try {
      await databases.createDocument(DATABASE_ID, COLLECTIONS.LISTS, listId, {
        boardId,
        title: listTitle,
        order: Date.now(),
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error creating list:', error);
      // Revert on error
      onRefresh();
    }
  };

  if (isCreating) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
        <input
          type="text"
          value={listTitle}
          onChange={(e) => setListTitle(e.target.value)}
          onBlur={createList}
          onKeyPress={(e) => e.key === 'Enter' && createList()}
          autoFocus
          placeholder="Liste başlığı..."
          className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/30"
        />
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsCreating(true)}
      className="min-w-[260px] sm:min-w-[280px] rounded-2xl border-2 border-dashed border-white/20 px-4 py-3 text-left text-white/60 transition hover:border-white/40 hover:bg-white/5"
    >
      + Yeni Liste
    </button>
  );
}