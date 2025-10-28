# Appwrite Manuel Setup Rehberi

## 🚨 Sorun
Appwrite'da attribute'lar düzgün oluşturulmadı. Manuel olarak oluşturmalısınız.

## 📋 Adımlar

### 1. Appwrite Console'a Giriş
- Tarayıcıda: https://sunday.trackltup.com
- Project: `68fd5dd80012bbc66ee6`

### 2. Database Oluştur
- Sol menü: **Databases**
- **Create Database**
- Database Name: `MoodMatch Database`
- Database ID: `68ffd043000b49ca4af3` (otomatik)

### 3. Collections Oluştur

#### Collection 1: `users`

**Attributes:**
```
sessionId (string, 255, required)
mood (string, 50, required)
isActive (string, 50, required) // "1" veya "0" olarak kullanacağız
createdAt (string, 50, required)
```

**Indexes:**
```
idx_sessionId: sessionId (ASC)
idx_isActive: isActive (ASC)
```

#### Collection 2: `conversations`

**Attributes:**
```
user1Id (string, 255, required)
user2Id (string, 255, required)
isActive (string, 50, required)
createdAt (string, 50, required)
```

**Indexes:**
```
idx_user1Id: user1Id (ASC)
idx_user2Id: user2Id (ASC)
```

#### Collection 3: `messages`

**Attributes:**
```
conversationId (string, 255, required)
senderId (string, 255, required)
content (string, 2000, required)
sentiment (string, 50, optional)
createdAt (string, 50, required)
```

**Indexes:**
```
idx_conversationId: conversationId (ASC)
idx_createdAt: createdAt (ASC)
```

## ⚠️ ÖNEMLİ NOTLAR

1. **String Type Kullanın**: Boolean yerine string kullanıyoruz çünkü Appwrite SDK sorun yaratabiliyor.
2. **Required Fields**: Yukarıdaki tüm alanları "required" olarak işaretleyin.
3. **Permissions**: Her collection için `read("any")` ve `write("any")` izinlerini verin.

## 🔍 Kontrol Et

Collection'ları oluşturduktan sonra:
- Her birinde attribute'ları kontrol edin
- Index'leri kontrol edin
- Her collection'da 4 attribute olduğundan emin olun

## ✅ Tamamlandıktan Sonra

1. `.env` dosyasını kontrol edin
2. Next.js sunucusunu yeniden başlatın
3. Mood seçip tekrar deneyin

