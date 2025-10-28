'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getMoodEmoji, getMoodLabel } from '@/lib/utils';

const moods = [
  { id: 'happy', emoji: '😊' },
  { id: 'excited', emoji: '🤩' },
  { id: 'calm', emoji: '😌' },
  { id: 'sad', emoji: '😢' },
  { id: 'anxious', emoji: '😰' },
  { id: 'lonely', emoji: '😔' },
];

export default function MoodSelectionPage() {
  const router = useRouter();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleMoodSelect = async (moodId: string) => {
    setSelectedMood(moodId);
    setIsSearching(true);

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: moodId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API Error:', errorData);
        alert(`Hata: ${errorData.error || 'Sunucu hatası'}`);
        setIsSearching(false);
        return;
      }

      const data = await response.json();
      console.log('Match Response:', data);

      if (data.conversationId) {
        router.push(`/chat/${data.conversationId}`);
      } else if (data.waiting) {
        alert('Eşleşme bulunamadı. Lütfen tekrar deneyin.');
        setIsSearching(false);
      } else {
        setIsSearching(false);
      }
    } catch (error) {
      console.error('Match error:', error);
      alert('Bir hata oluştu. Lütfen tekrar deneyin.');
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        <h1 className="text-5xl font-bold text-center mb-4 gradient-text">
          Ruh Haliniz Nedir?
        </h1>
        <p className="text-center text-gray-600 mb-12">
          Aynı modda biriyle eşleşmek için seçim yapın
        </p>

        {isSearching ? (
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-600 mb-4"></div>
            <p className="text-xl text-gray-600">Eşleşme aranıyor...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {moods.map((mood) => (
              <button
                key={mood.id}
                onClick={() => handleMoodSelect(mood.id)}
                className={`glass-effect rounded-2xl p-8 text-center mood-hover ${
                  selectedMood === mood.id ? 'ring-4 ring-purple-400' : ''
                }`}
              >
                <div className="text-6xl mb-4">{mood.emoji}</div>
                <p className="text-lg font-semibold">{getMoodLabel(mood.id)}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

