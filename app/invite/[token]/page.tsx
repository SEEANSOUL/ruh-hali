'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle2, AlertTriangle, LogIn } from 'lucide-react';
import { account, databases, COLLECTIONS, DATABASE_ID } from '@/lib/appwrite';
import { useBoardStore } from '@/store/boardStore';

type InviteStatus = 'loading' | 'joining' | 'success' | 'not-found' | 'unauthorized' | 'error';

export default function InvitePage({ params }: { params: { token: string } }) {
  const router = useRouter();
  const { currentUser, setUser } = useBoardStore();
  const [status, setStatus] = useState<InviteStatus>('loading');
  const [message, setMessage] = useState<string>('');

  useEffect(() => {
    const joinBoard = async () => {
      try {
        setStatus('loading');

        let user = currentUser;
        if (!user) {
          try {
            const accountUser = await account.get();
            user = {
              $id: accountUser.$id,
              name: accountUser.name,
              email: accountUser.email,
            };
            setUser(user);
          } catch (error) {
            console.error('Invite auth error:', error);
            setStatus('unauthorized');
            setMessage('Tahtaya katılmak için önce giriş yapmalısın.');
            return;
          }
        }

        if (!DATABASE_ID) {
          setStatus('error');
          setMessage('Sunucu yapılandırmasında sorun var. Daha sonra tekrar deneyin.');
          return;
        }

        setStatus('joining');
        const { Query } = await import('appwrite');
        const response = await databases.listDocuments(DATABASE_ID, COLLECTIONS.BOARDS, [
          Query.equal('shareToken', params.token),
        ]);

        if (!response.total || response.documents.length === 0) {
          setStatus('not-found');
          setMessage('Davetiye bağlantısı geçersiz veya tahta bulunamadı.');
          return;
        }

        const board = response.documents[0];
        const members: string[] = board.members || [];

        if (!members.includes(user!.$id)) {
          await databases.updateDocument(DATABASE_ID, COLLECTIONS.BOARDS, board.$id, {
            members: [...members, user!.$id],
          });
        }

        setStatus('success');
        setMessage('Tahtaya başarıyla katıldın! Yönlendiriliyorsun...');

        setTimeout(() => {
          router.replace(`/board/${board.$id}`);
        }, 1200);
      } catch (error) {
        console.error('Invite join error:', error);
        setStatus('error');
        setMessage('Bir hata oluştu. Lütfen daha sonra tekrar deneyin.');
      }
    };

    joinBoard();
  }, [params.token, currentUser, setUser, router]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
      case 'joining':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4"
          >
            <Loader2 className="w-12 h-12 text-white animate-spin" />
            <p className="text-white/80 text-sm">Tahtaya bağlanılıyor...</p>
          </motion.div>
        );
      case 'success':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <CheckCircle2 className="w-14 h-14 text-emerald-400" />
            <p className="text-white text-lg font-semibold">Hazırsın!</p>
            <p className="text-white/70 text-sm">{message}</p>
          </motion.div>
        );
      case 'not-found':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <AlertTriangle className="w-12 h-12 text-amber-400" />
            <p className="text-white text-lg font-semibold">Bağlantı geçersiz</p>
            <p className="text-white/70 text-sm">{message}</p>
          </motion.div>
        );
      case 'unauthorized':
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <LogIn className="w-12 h-12 text-white" />
            <p className="text-white text-lg font-semibold">Giriş yapman gerekiyor</p>
            <p className="text-white/70 text-sm">{message}</p>
            <button
              onClick={() => router.replace('/')}
              className="mt-2 px-4 py-2 bg-white/15 hover:bg-white/25 text-white text-sm font-medium rounded-full transition"
            >
              Giriş sayfasına git
            </button>
          </motion.div>
        );
      case 'error':
      default:
        return (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-3 text-center"
          >
            <AlertTriangle className="w-12 h-12 text-red-400" />
            <p className="text-white text-lg font-semibold">Bir hata oluştu</p>
            <p className="text-white/70 text-sm">{message}</p>
            <button
              onClick={() => router.replace('/')}
              className="mt-2 px-4 py-2 bg-white/15 hover:bg-white/25 text-white text-sm font-medium rounded-full transition"
            >
              Ana sayfaya dön
            </button>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] flex items-center justify-center px-4 text-white">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/10 bg-[#111111]/90 backdrop-blur-xl p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
        >
          {renderContent()}
        </motion.div>
      </div>
    </div>
  );
}

