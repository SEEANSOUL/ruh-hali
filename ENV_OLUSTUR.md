# 📝 .env.local Dosyası Oluşturma

## Sorun
404 Collection Not Found hatası alıyorsunuz çünkü `.env.local` dosyası eksik veya Database ID yanlış.

## Çözüm - 2 Dakika

### 1. Appwrite Console'da Database ID'yi Bulun

1. https://sunday.trackltup.com → Login
2. Sol menüden **"Databases"**
3. Database adına tıklayın (veya sağ taraftaki **Settings** simgesine)
4. **Database ID** kopyalayın (örn: `67abc123def456789012`)
5. Bu ID'yi bir yere not edin

### 2. .env.local Dosyası Oluşturun

Proje kök dizininde `.env.local` dosyası oluşturun ve içine şunu yazın:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://sunday.trackltup.com/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=69014484000b6c709dd7
NEXT_PUBLIC_APPWRITE_DATABASE_ID=BURAYA_DATABASE_ID_YAZ
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards
```

**ÖNEMLİ:** `BURAYA_DATABASE_ID_YAZ` yerine gerçek Database ID'yi yazın!

### 3. Collections Kontrol Edin

Appwrite Console'da şu collection'lar olmalı:
- ✅ `boards` (Collection ID: boards)
- ✅ `lists` (Collection ID: lists)
- ✅ `cards` (Collection ID: cards)

Eğer yoksa **ACIL_COZUM.md** dosyasını takip ederek oluşturun.

### 4. Serveri Yeniden Başlatın

```bash
# Terminal'de Ctrl+C ile durdurun
npm run dev
```

### 5. Test Edin

1. http://localhost:3000
2. "Yeni Tahta Oluştur" butonuna tıklayın
3. Artık hata almamalısınız! ✅

## ⚠️ Hala Hata Alıyorum

**Collection Not Found:**
- Collection ID'ler tam olarak `boards`, `lists`, `cards` olmalı
- Büyük/küçük harf duyarlı! (`Boards` ❌ `boards` ✅)

**Database Not Found:**
- Database ID doğru yazılmış mı?
- `.env.local` dosyasında yazım hatası var mı?

**401 Unauthorized:**
- Email authentication aktif mi? → **AUTHENTICATION_KURULUMU.md**

**403 Forbidden:**
- Permissions ayarlanmış mı? → Her collection için Users grubuna izin verin

