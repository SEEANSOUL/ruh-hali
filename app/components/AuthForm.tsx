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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl mx-auto flex items-center justify-center mb-4"
          >
            {isLogin ? (
              <LogIn className="w-8 h-8 text-white" />
            ) : (
              <UserPlus className="w-8 h-8 text-white" />
            )}
          </motion.div>
          <h2 className="text-3xl font-bold text-gray-800">
            {isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
          </h2>
          <p className="text-gray-600 mt-2">
            Trello Clone'a hoş geldiniz
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ad Soyad
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-posta
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              placeholder="ornek@email.com"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Şifre
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              placeholder="••••••••"
            />
          </motion.div>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
            >
              {error}
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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
            className="text-blue-500 hover:text-blue-600 font-medium"
          >
            {isLogin ? "Hesabınız yok mu? Kayıt olun" : "Zaten hesabınız var mı? Giriş yapın"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
