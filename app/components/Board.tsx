'use client';

import { useEffect, useState } from 'react';
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Plus, Settings, Users, LogOut, Share2, Link2, MessageCircle, Mail } from 'lucide-react';
import { account, databases, COLLECTIONS, DATABASE_ID, generateId } from '@/lib/appwrite';
import { useBoardStore, List, Card, Board as BoardModel } from '@/store/boardStore';
import ListComponent from './List';
import CardComponent from './Card';
import CreateBoardModal from './CreateBoardModal';

export default function Board({ boardId }: { boardId: string }) {
  const { currentUser, currentBoard, setCurrentBoard, setUser, addListToCurrentBoard, removeListFromCurrentBoard, addCardToCurrentBoard, removeCardFromCurrentBoard } = useBoardStore();
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);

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
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#3c3c3c] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-3 relative w-full sm:w-auto">
          <button
            onClick={() => setShareMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition border border-gray-300 text-gray-700 hover:bg-gray-100 w-fit"
            title="Paylaşım seçeneklerini aç"
          >
            <Share2 className="w-4 h-4" />
            Paylaş
          </button>

          {shareMenuOpen && (
            <div className="absolute top-12 left-0 w-full sm:w-56 rounded-2xl border border-gray-200 bg-white shadow-xl z-20 overflow-hidden">
              <button
                onClick={handleCopyInvite}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                <Link2 className="w-4 h-4" />
                <span>{copiedInvite ? 'Bağlantı kopyalandı' : 'Bağlantıyı kopyala'}</span>
              </button>
              <button
                onClick={handleShareWhatsApp}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp ile gönder</span>
              </button>
              <button
                onClick={handleShareEmail}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                <Mail className="w-4 h-4 text-[#f97316]" />
                <span>E-posta gönder</span>
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <h1 className="text-2xl font-bold text-gray-800 leading-tight break-words">{currentBoard.name}</h1>
            <div className="flex items-center gap-2 text-gray-600 text-sm">
              <Users className="w-4 h-4" />
              <span>{currentBoard.members?.length || 1} üye</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto sm:justify-end">
          <HeaderCreateListButton boardId={boardId} onRefresh={fetchBoard} addListToCurrentBoard={addListToCurrentBoard} />
          
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700 font-medium">
            <span>{currentUser?.name}</span>
          </div>
          
          <button
            onClick={handleLogout}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition"
            title="Çıkış Yap"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Board Content */}
      <div className="px-3 sm:px-6 py-4 sm:py-6 overflow-x-auto">
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-3 sm:gap-4 pb-4">
            {currentBoard.lists?.map((list: List, index: number) => (
              <ListComponent key={list.$id} list={list} index={index} boardId={boardId} onRefresh={fetchBoard} removeListFromCurrentBoard={removeListFromCurrentBoard} addCardToCurrentBoard={addCardToCurrentBoard} removeCardFromCurrentBoard={removeCardFromCurrentBoard} />
            ))}
            
            {/* Add List Button */}
            <div className="min-w-[240px] sm:min-w-[280px] h-fit">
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
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3c3c3c] focus:border-transparent outline-none text-sm w-full sm:w-48"
        />
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsCreating(true)}
      className="flex items-center justify-center gap-2 px-4 py-2 bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white rounded-lg transition text-sm font-medium w-full sm:w-auto"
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
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 min-w-[280px]">
        <input
          type="text"
          value={listTitle}
          onChange={(e) => setListTitle(e.target.value)}
          onBlur={createList}
          onKeyPress={(e) => e.key === 'Enter' && createList()}
          autoFocus
          placeholder="Liste başlığı..."
          className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#3c3c3c] focus:border-transparent outline-none text-sm"
        />
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsCreating(true)}
      className="bg-white border-2 border-dashed border-gray-300 hover:border-[#3c3c3c] rounded-2xl px-4 py-3 min-w-[240px] sm:min-w-[280px] text-left text-gray-600 font-medium transition hover:bg-gray-50"
    >
      + Yeni Liste
    </button>
  );
}