# ⚡ HIZLI ÇÖZÜM - Appwrite Attribute Sorunu

## 🐛 Sorun
Appwrite collection'larında attribute'lar eksik veya yanlış.

## ✅ Çözüm

### 1. Appwrite Console'a Giriş
https://sunday.trackltup.com → Database ID: `68ffd043000b49ca4af3`

### 2. `users` Collection'unu Aç
- Attributes sekmesine git
- Şu attribute'ları ekle (eğer yoksa):

```
✅ sessionId (string, 255 chars, required)
✅ mood (string, 50 chars, required)  
✅ isActive (string, 50 chars, required)
✅ createdAt (string, 50 chars, required)
```

### 3. `conversations` Collection'unu Aç
- Şu attribute'ları ekle:

```
✅ user1Id (string, 255 chars, required)
✅ user2Id (string, 255 chars, required)
✅ isActive (string, 50 chars, required)
✅ createdAt (string, 50 chars, required)
```

### 4. `messages` Collection'unu Aç
- Şu attribute'ları ekle:

```
✅ conversationId (string, 255 chars, required)
✅ senderId (string, 255 chars, required)
✅ content (string, 2000 chars, required)
✅ sentiment (string, 50 chars, optional)
✅ createdAt (string, 50 chars, required)
```

## 🔄 Sonraki Adım
Attribute'ları ekledikten sonra:
1. Next.js sunucusunu yeniden başlat
2. Tarayıcıyı yenile
3. Mood seçip tekrar dene

## 💡 Not
Eğer attribute eklemeye izin vermiyorsa, collection'ları silip yeniden oluşturun.

