# 🔑 API Key Alma Rehberi

MoodMatch projesini kurmak için Appwrite API Key'ine ihtiyacınız var.

## 📍 API Key Alma Adımları

### 1. Appwrite Console'a Gidin

Tarayıcınızda şu adrese gidin:
```
https://sunday.trackltup.com
```

### 2. Settings → API Keys

Sol menüden:
1. **Settings** tıklayın
2. **API Keys** sekmesine gidin

### 3. Yeni API Key Oluşturun

1. **Create API Key** butonuna tıklayın
2. **Key Name**: `MoodMatch Setup` (istediğiniz isim olabilir)
3. **Scopes** (İzinler):
   - ✅ `collections.read`
   - ✅ `collections.write`
   - ✅ `documents.read`
   - ✅ `documents.write`

4. **Create** butonuna tıklayın

### 4. API Key'i Kopyalayın

⚠️ **ÖNEMLİ**: API Key'i bir daha göremezsiniz! Kopyaladığınızdan emin olun.

API Key şöyle görünür:
```
ak-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 5. .env Dosyasına Ekleyin

Proje kök dizininde `.env` dosyası oluşturun (yoksa):

```bash
# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_ENDPOINT="https://sunday.trackltup.com/v1"
NEXT_PUBLIC_APPWRITE_PROJECT_ID="68ffd043000b49ca4af3"

# Appwrite API Key (Yukarıdaki adımlarla aldığınız key)
APPWRITE_API_KEY="ak-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx"

# Socket.io Server
SOCKET_URL="http://localhost:3001"
```

### 6. Collections Oluşturun

```bash
npm run setup:collections
```

## 🎯 Ekran Görüntüsü Yardımı

API Keys sayfası şuna benzer:

```
┌─────────────────────────────────────┐
│  Settings > API Keys                 │
├─────────────────────────────────────┤
│                                     │
│  [Create API Key]  ← Bu butona tıkla │
│                                     │
│  Existing Keys:                     │
│  - MoodMatch Setup                  │
│    Created: 2 days ago              │
│                                     │
└─────────────────────────────────────┘
```

## ⚠️ Sorun Giderme

### "API Key bulunamadı"
- Settings → API Keys sayfasına gittiğinizden emin olun
- Sol menüden doğru yere tıkladığınızdan emin olun

### "Unauthorized" hatası
- API Key'i doğru kopyaladığınızdan emin olun
- Başındaki `ak-` prefix'i dahil olsun
- .env dosyasını düzenledikten sonra terminal'i yeniden başlatın

### "Collections oluşturulamadı"
- API Key'de doğru scopes seçili olduğundan emin olun
- Yeni API Key oluşturun

## ✅ Başarı Kontrolü

API Key doğru kurulmuşsa şu komutu çalıştırdığınızda:

```bash
npm run setup:collections
```

Şöyle bir çıktı görmelisiniz:

```
🚀 Appwrite Collections Oluşturuluyor...

📦 Users oluşturuluyor...
✅ Collection oluşturuldu: users
   ✓ sessionId attribute eklendi
   ...

✨ Tamamlandı!
```

---

**İyi kodlamalar! 💜**


