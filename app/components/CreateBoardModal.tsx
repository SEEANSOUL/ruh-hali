'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { databases, COLLECTIONS, DATABASE_ID } from '@/lib/appwrite';
import { generateId } from '@/lib/appwrite';
import { useBoardStore } from '@/store/boardStore';

export default function CreateBoardModal({ onClose }: { onClose: () => void }) {
  const [boardName, setBoardName] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser, addBoard } = useBoardStore();

  const createBoard = async () => {
    if (!boardName.trim()) return;

    // Database ID kontrolü
    if (!DATABASE_ID || DATABASE_ID.trim() === '') {
      alert('❌ HATA: Database ID ayarlanmamış!\n\nLütfen:\n1. Appwrite Console\'a gidin: https://sunday.trackltup.com\n2. Databases → Database ID\'yi kopyalayın\n3. .env.local dosyası oluşturun:\n   NEXT_PUBLIC_APPWRITE_DATABASE_ID=YOUR_DATABASE_ID\n\nDetaylar: ENV_OLUSTUR.md');
      return;
    }

    setLoading(true);
    try {
      const shareToken = generateId();
      const board = await databases.createDocument(DATABASE_ID, COLLECTIONS.BOARDS, generateId(), {
        name: boardName,
        owner: currentUser?.$id,
        members: [currentUser?.$id],
        shareToken,
        createdAt: new Date().toISOString(),
      });

      // Create default lists
      const lists = ['Yapılacaklar', 'Yapılıyor', 'Yapıldı'];
      for (let i = 0; i < lists.length; i++) {
        await databases.createDocument(DATABASE_ID, COLLECTIONS.LISTS, generateId(), {
          boardId: board.$id,
          title: lists[i],
          order: i,
          createdAt: new Date().toISOString(),
        });
      }

      onClose();
      window.location.href = `/board/${board.$id}`;
    } catch (error: any) {
      console.error('Error creating board:', error);
      
      // Daha anlaşılır hata mesajları
      if (error.code === 404) {
        if (error.message && error.message.includes('Project')) {
          alert('❌ HATA: Database ID ayarlanmamış veya yanlış!\n\nURL\'de Project ID kullanılıyor. .env.local dosyasında NEXT_PUBLIC_APPWRITE_DATABASE_ID eksik.\n\nÇÖZÜM:\n1. Appwrite Console: https://sunday.trackltup.com\n2. Databases → Database ID\'yi kopyalayın\n3. Proje kök dizininde .env.local oluşturun:\n   NEXT_PUBLIC_APPWRITE_DATABASE_ID=YOUR_DATABASE_ID\n\nDetaylar: ENV_OLUSTUR.md');
        } else if (error.message && error.message.includes('Collection')) {
          alert('❌ HATA: Collection bulunamadı!\n\nCollections oluşturulmamış olabilir.\n\nLütfen:\n1. Appwrite Console → Databases\n2. Collection oluşturun: boards, lists, cards\n\nDetaylar: APPWRITE_KURULUM.md');
        } else {
          alert('❌ HATA: Database veya Collection bulunamıyor!\n\nKontrol edin:\n- .env.local dosyası var mı?\n- Database ID doğru mu?\n- Collections oluşturulmuş mu?\n\nDetaylar: ENV_OLUSTUR.md');
        }
      } else if (error.code === 401 || error.code === 403) {
        alert('❌ İZİN HATASI!\n\nKontrol edin:\n- Email authentication aktif mi?\n- Collection permissions ayarlı mı? (Users grubuna izin verin)\n\nDetaylar: AUTHENTICATION_KURULUMU.md');
      } else {
        alert('❌ Hata: ' + (error.message || error.toString()));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111111] p-6 text-white shadow-[0_30px_90px_rgba(0,0,0,0.6)] backdrop-blur"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white">Yeni Tahta Oluştur</h2>
            <button
              onClick={onClose}
              className="rounded-lg p-2 transition hover:bg-white/10"
            >
              <X className="w-5 h-5 text-white/70" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-white/70">
                Tahta Adı
              </label>
              <input
                type="text"
                value={boardName}
                onChange={(e) => setBoardName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createBoard()}
                placeholder="Örn: Kişisel Projeler"
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-2 text-white placeholder-white/40 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/30"
                autoFocus
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 rounded-lg border border-white/15 px-4 py-2 text-white/70 transition hover:bg-white/10"
              >
                İptal
              </button>
              <button
                onClick={createBoard}
                disabled={loading || !boardName.trim()}
                className="flex-1 rounded-lg bg-white/10 px-4 py-2 text-white transition hover:bg-white/20 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? 'Oluşturuluyor...' : 'Oluştur'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
