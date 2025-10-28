# 🎭 MoodMatch - Proje Dökümanı

## 📌 Genel Bakış

**MoodMatch**, kullanıcıların ruh hallerine göre eşleşip anonim olarak konuşabildiği bir web uygulamasıdır.

## 🏗️ Mimari

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **State Management**: React Hooks (useState, useEffect)

### Backend
- **API**: Next.js API Routes
- **Real-time**: Socket.io
- **Database**: Appwrite (Cloud)
- **AI**: Custom sentiment analysis

## 📂 Dosya Yapısı

```
ruh-hali/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                 # Landing page
│   ├── globals.css              # Global styles
│   ├── api/
│   │   └── match/
│   │       └── route.ts        # Match API endpoint
│   ├── mood-selection/
│   │   └── page.tsx            # Mood selection page
│   └── chat/
│       └── [id]/
│           └── page.tsx        # Chat page
├── lib/
│   ├── appwrite.ts             # Appwrite SDK integration
│   ├── sentiment.ts            # Sentiment analysis
│   └── utils.ts                # Utility functions
├── server/
│   └── socket-server.js        # Socket.io server
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── .gitignore
```

## 🔄 Kullanıcı Akışı

### 1. Landing Page (`app/page.tsx`)
- Hoş geldiniz ekranı
- Özellikler gösterimi
- "Başla" butonu ile mood selection'a yönlendirme

### 2. Mood Selection (`app/mood-selection/page.tsx`)
- Kullanıcı ruh halini seçer (happy, sad, anxious, etc.)
- `/api/match` endpoint'ine POST request gönderilir
- Eşleşme bulunursa chat sayfasına yönlendirilir
- Bulunamazsa yeni kullanıcı olarak bekler

### 3. Chat Page (`app/chat/[id]/page.tsx`)
- Socket.io ile gerçek zamanlı bağlantı
- Mesaj gönderme/alma
- Typing indicator
- Sentiment analysis ile mesaj analizi

## 🗄️ Veritabanı (Appwrite)

### Collections

#### 1. users
```typescript
{
  id: string
  sessionId: string (unique)
  mood: string
  isActive: boolean
  createdAt: string
}
```

#### 2. conversations
```typescript
{
  id: string
  user1Id: string
  user2Id: string
  isActive: boolean
  createdAt: string
}
```

#### 3. messages
```typescript
{
  id: string
  conversationId: string
  senderId: string
  content: string
  sentiment: string (positive/negative/neutral)
  createdAt: string
}
```

## 🔌 API Endpoints

### POST /api/match
Kullanıcıları eşleştirir.

**Request:**
```json
{
  "mood": "happy"
}
```

**Response (Found):**
```json
{
  "conversationId": "abc123",
  "matched": true,
  "sessionId": "xyz789"
}
```

**Response (Not Found):**
```json
{
  "waiting": true,
  "sessionId": "xyz789"
}
```

## 🎨 Tasarım Sistemi

### Renkler
- **Primary**: Purple (`#8B5CF6`)
- **Secondary**: Pink (`#EC4899`)
- **Background**: Gradient (purple-pink-indigo)

### UI Patterns
- **Glass Morphism**: `glass-effect` class
- **Hover Effects**: `mood-hover` class
- **Gradient Text**: `gradient-text` class

### Responsive
- Mobile-first approach
- Breakpoints: md (768px), lg (1024px)

## 🔐 Güvenlik

1. **Anonimlik**: Session ID kullanımı
2. **Message Filtering**: Sentiment analysis
3. **Rate Limiting**: Socket.io ile
4. **Input Validation**: Sanitization

## 🚀 Deployment

### Development
```bash
npm run dev      # Terminal 1
npm run socket   # Terminal 2
```

### Production
- **Frontend**: Vercel
- **Backend**: Vercel API Routes
- **Socket.io**: Render/Railway
- **Database**: Appwrite Cloud

## 📈 İlerleme

### Tamamlanan
- ✅ Frontend structure
- ✅ Socket.io setup
- ✅ Appwrite integration
- ✅ Sentiment analysis
- ✅ UI/UX design

### Yakında
- 🔄 Real-time matching
- 🔄 Message persistence
- 🔄 Authentication
- 🔄 User profiles

## 🐛 Bilinen Sorunlar

1. Socket.io client-server bağlantısı test edilmedi
2. Appwrite collections henüz oluşturulmadı
3. Environment variables manuel eklenmeli

## 💡 Geliştirme İpuçları

1. **Socket.io**: Terminal'de ayrı çalıştır
2. **Appwrite**: Console'dan collections oluştur
3. **Hot Reload**: Next.js otomatik reload yapar

## 🎯 Hedefler

- [ ] Kullanıcı eşleştirme mantığını iyileştir
- [ ] Real-time sentiment visualization
- [ ] Mobile app (React Native)
- [ ] Privacy features

---

**Son Güncelleme**: 2024


