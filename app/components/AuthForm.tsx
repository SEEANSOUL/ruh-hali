'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, Loader2 } from 'lucide-react';
import { account, generateId } from '@/lib/appwrite';
import { useBoardStore } from '@/store/boardStore';

export default function AuthForm() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setUser } = useBoardStore();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Önce mevcut session'ı kontrol et ve varsa sonlandır
      try {
        const sessions = await account.listSessions();
        if (sessions.sessions && sessions.sessions.length > 0) {
          // Tüm aktif session'ları sonlandır
          for (const session of sessions.sessions) {
            try {
              await account.deleteSession(session.$id);
            } catch (deleteErr) {
              console.log('Session silinirken hata:', deleteErr);
            }
          }
        }
      } catch (sessionErr: any) {
        // Session yoksa veya hata alırsak devam et
        if (sessionErr.code !== 401) {
          console.log('Session kontrolü:', sessionErr.message);
        }
      }

      if (isLogin) {
        // Login
        await account.createEmailPasswordSession(email, password);
        const user = await account.get();
        setUser({
          $id: user.$id,
          name: user.name,
          email: user.email,
        });
      } else {
        // Register
        await account.create(generateId(), email, password, name);
        // Login after register
        await account.createEmailPasswordSession(email, password);
        const user = await account.get();
        setUser({
          $id: user.$id,
          name: user.name,
          email: user.email,
        });
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      
      // Daha anlaşılır hata mesajları
      if (err.code === 401) {
        if (err.message && err.message.includes('authentication')) {
          setError('Email authentication aktif değil! Lütfen Appwrite Console\'da Email provider\'ı aktif edin. Detaylar: AUTHENTICATION_KURULUMU.md');
        } else if (err.message && err.message.includes('Invalid credentials')) {
          setError('Email veya şifre hatalı. Lütfen kontrol edin.');
        } else {
          setError('Yetki hatası! Email authentication aktif olmayabilir. Appwrite Console\'da kontrol edin: https://sunday.trackltup.com → Auth → Settings → Email');
        }
      } else if (err.code === 409) {
        setError('Bu email adresi zaten kullanılıyor. Giriş yapın veya farklı bir email deneyin.');
      } else if (err.message && err.message.includes('session is active')) {
        setError('Zaten aktif bir oturumunuz var. Sayfayı yenileyin veya çıkış yapın.');
        // Sayfayı yenile
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        setError(err.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#070707] p-4 text-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111111] p-8 shadow-[0_25px_80px_rgba(0,0,0,0.55)] backdrop-blur"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center border border-white/10 bg-[#141414]"
          >
            {isLogin ? (
              <LogIn className="w-8 h-8 text-white" />
            ) : (
              <UserPlus className="w-8 h-8 text-white" />
            )}
          </motion.div>
          <h2 className="text-3xl font-bold text-white">
            {isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
          </h2>
          <p className="text-white/60 mt-2">
            Palalorelo'ya hoş geldiniz
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-sm font-medium text-white/70 mb-1">
                Ad Soyad
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-2 text-white placeholder-white/40 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/30"
                required
                placeholder="John Doe"
              />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <label className="block text-sm font-medium text-white/70 mb-1">
              E-posta
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-2 text-white placeholder-white/40 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/30"
              required
              placeholder="ornek@email.com"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className="block text-sm font-medium text-white/70 mb-1">
              Şifre
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-4 py-2 text-white placeholder-white/40 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/30"
              required
              placeholder="••••••••"
            />
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-red-200"
            >
              {error}
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-white/10 py-3 font-semibold text-white transition-all hover:bg-white/20 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Yükleniyor...
              </>
            ) : isLogin ? (
              'Giriş Yap'
            ) : (
              'Kayıt Ol'
            )}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setEmail('');
              setPassword('');
              setName('');
            }}
            className="font-medium text-white/70 transition hover:text-white"
          >
            {isLogin ? "Hesabınız yok mu? Kayıt olun" : "Zaten hesabınız var mı? Giriş yapın"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
