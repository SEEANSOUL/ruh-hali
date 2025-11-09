'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Kanban, Calendar, MoreVertical, Trash2 } from 'lucide-react';
import { account, databases, COLLECTIONS, DATABASE_ID } from '@/lib/appwrite';
import { useBoardStore } from '@/store/boardStore';
import CreateBoardModal from './CreateBoardModal';
import { useState } from 'react';

export default function BoardsList() {
  const { currentUser, boards, setBoards, setUser } = useBoardStore();
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchBoards();
    }
  }, [currentUser]);

  const checkUser = async () => {
    try {
      // Eğer store'da user varsa, API çağrısı yapma (performans için)
      if (currentUser) return;
      
      // Store'da user yoksa API'den al
      const user = await account.get();
      setUser({
        $id: user.$id,
        name: user.name,
        email: user.email,
      });
    } catch (error) {
      // Hata varsa (session yoksa) user'ı temizle
      setUser(null);
    }
  };

  const fetchBoards = async () => {
    if (!currentUser) return;

    if (!DATABASE_ID || DATABASE_ID.trim() === '') {
      console.error('❌ NEXT_PUBLIC_APPWRITE_DATABASE_ID ayarlanmamış. ENV_OLUSTUR.md adımlarını izleyin.');
      if (typeof window !== 'undefined') {
        alert('❌ HATA: Database ID ayarlanmamış!\n\nLütfen .env.local dosyasına NEXT_PUBLIC_APPWRITE_DATABASE_ID değerini ekleyin ve sunucuyu yeniden başlatın.\n\nDetaylar: ENV_OLUSTUR.md');
      }
      return;
    }

    try {
      const { Query } = await import('appwrite');
      const response = await databases.listDocuments(DATABASE_ID, COLLECTIONS.BOARDS, [
        Query.contains('members', currentUser.$id)
      ]);
      setBoards(response.documents);
    } catch (error) {
      console.error('Error fetching boards:', error);
      const err: any = error as any;
      if (err?.code === 404) {
        if (err?.message?.includes('Collection')) {
          alert('❌ HATA: "boards" koleksiyonu bulunamadı. Appwrite Console → Databases → Koleksiyonları oluşturun veya env’de doğru koleksiyon ID’sini verin.');
        } else if (err?.message?.includes('Database')) {
          alert('❌ HATA: Database bulunamadı. .env.local içindeki NEXT_PUBLIC_APPWRITE_DATABASE_ID değerini kontrol edin.');
        }
      }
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

  const handleDeleteBoard = async (boardId: string) => {
    if (!confirm('Bu tahtayı silmek istediğinizden emin misiniz?')) return;

    try {
      // First, get all lists in the board
      const { Query } = await import('appwrite');
      const lists = await databases.listDocuments(DATABASE_ID, COLLECTIONS.LISTS, [
        Query.equal('boardId', boardId)
      ]);

      // Delete all cards in each list
      for (const list of lists.documents) {
        const cards = await databases.listDocuments(DATABASE_ID, COLLECTIONS.CARDS, [
          Query.equal('listId', list.$id)
        ]);
        
        for (const card of cards.documents) {
          await databases.deleteDocument(DATABASE_ID, COLLECTIONS.CARDS, card.$id);
        }
      }

      // Delete all lists
      for (const list of lists.documents) {
        await databases.deleteDocument(DATABASE_ID, COLLECTIONS.LISTS, list.$id);
      }

      // Finally, delete the board
      await databases.deleteDocument(DATABASE_ID, COLLECTIONS.BOARDS, boardId);
      
      // Refresh the board list
      fetchBoards();
    } catch (error) {
      console.error('Error deleting board:', error);
      alert('Tahta silinirken bir hata oluştu.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] p-8 text-white">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="mb-2 text-5xl font-bold text-white">Palalorelo</h1>
            <p className="text-white/60">Görevlerinizi organize edin</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="rounded-full border border-white/10 bg-[#111111] px-4 py-2 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
              <span className="text-sm font-medium text-white/80">{currentUser?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              Çıkış
            </button>
          </div>
        </div>
      </div>

      {/* Boards Grid */}
      <div className="max-w-6xl mx-auto">
        <h2 className="mb-6 text-2xl font-bold text-white">Tahtalarım</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Create Board Card */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreateBoard(true)}
            className="rounded-2xl border-2 border-dashed border-white/15 bg-[#0f0f0f] p-8 text-center transition hover:border-white/30 hover:bg-white/5 group"
          >
            <Plus className="w-12 h-12 text-white mx-auto mb-3 transition group-hover:scale-110" />
            <p className="font-semibold text-white/80">Yeni Tahta Oluştur</p>
          </motion.button>

          {/* Existing Boards */}
          {boards.map((board, index) => (
            <motion.div
              key={board.$id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative rounded-2xl border border-white/10 bg-[#0f0f0f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.45)] transition hover:border-white/20 hover:shadow-[0_28px_80px_rgba(0,0,0,0.55)] group"
            >
              <div className="absolute top-2 right-2 z-10">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteBoard(board.$id);
                  }}
                  className="rounded-lg p-2 opacity-0 transition hover:bg-red-500/15 group-hover:opacity-100"
                  title="Tahtayı Sil"
                >
                  <Trash2 className="w-4 h-4 text-red-300" />
                </button>
              </div>
              
              <div
                className="cursor-pointer"
                onClick={() => window.location.href = `/board/${board.$id}`}
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-white/10 bg-white/10">
                    <Kanban className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-1 font-bold text-white">{board.name}</h3>
                    <div className="flex items-center gap-2 text-sm text-white/60">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(board.createdAt).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-white/10 pt-4">
                  <p className="text-sm text-white/60">Açmak için tıklayın →</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {showCreateBoard && <CreateBoardModal onClose={() => setShowCreateBoard(false)} />}
    </div>
  );
}
