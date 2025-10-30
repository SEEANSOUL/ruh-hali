'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Kanban, Calendar } from 'lucide-react';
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
      const user = await account.get();
      setUser({
        $id: user.$id,
        name: user.name,
        email: user.email,
      });
    } catch (error) {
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
        Query.equal('owner', currentUser.$id)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Trello Clone</h1>
            <p className="text-white/80">Görevlerinizi organize edin</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg">
              <span className="text-white font-medium">{currentUser?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg text-white hover:bg-white/20 transition"
            >
              Çıkış Yap
            </button>
          </div>
        </div>
      </div>

      {/* Boards Grid */}
      <div className="max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-white mb-6">Tahtalarım</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Create Board Card */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateBoard(true)}
            className="bg-white/10 backdrop-blur-md border-2 border-dashed border-white/30 rounded-xl p-8 text-center hover:bg-white/20 transition group"
          >
            <Plus className="w-12 h-12 text-white mx-auto mb-3 group-hover:scale-110 transition" />
            <p className="text-white font-semibold">Yeni Tahta Oluştur</p>
          </motion.button>

          {/* Existing Boards */}
          {boards.map((board, index) => (
            <motion.div
              key={board.$id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-2xl transition cursor-pointer"
              onClick={() => window.location.href = `/board/${board.$id}`}
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <Kanban className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-1">{board.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(board.createdAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">Açmak için tıklayın →</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {showCreateBoard && <CreateBoardModal onClose={() => setShowCreateBoard(false)} />}
    </div>
  );
}
