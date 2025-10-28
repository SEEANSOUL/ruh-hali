'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 gradient-text">
            🎭 MoodMatch
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Ruh halinize göre anonim sohbet edin
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="glass-effect rounded-2xl p-6 text-center mood-hover">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold mb-2">Mood Seçimi</h3>
            <p className="text-gray-600">Ruh halinizi seçin</p>
          </div>

          <div className="glass-effect rounded-2xl p-6 text-center mood-hover">
            <div className="text-4xl mb-4">🤝</div>
            <h3 className="text-xl font-semibold mb-2">Anlık Eşleşme</h3>
            <p className="text-gray-600">Aynı modda biriyle buluşun</p>
          </div>

          <div className="glass-effect rounded-2xl p-6 text-center mood-hover">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-xl font-semibold mb-2">Tamamen Anonim</h3>
            <p className="text-gray-600">Kimliğiniz gizli</p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <button
            onClick={() => router.push('/mood-selection')}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-12 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            Başla 🚀
          </button>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-gray-500">
          <p>💜 MoodMatch ile kalbinizi paylaşın</p>
        </div>
      </div>
    </div>
  );
}

