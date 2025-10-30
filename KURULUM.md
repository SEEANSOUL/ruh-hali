# Trello Clone - Kurulum Rehberi

## 🚀 Hızlı Başlangıç

### 1. Bağımlılıkları Yükleyin

```bash
npm install
```

### 2. Appwrite Ayarları

#### a) Appwrite Console'a Giriş

1. https://cloud.appwrite.io adresine gidin
2. Hesap oluşturun veya giriş yapın

#### b) Proje Oluşturun

1. "Create Project" butonuna tıklayın
2. Proje adı: "Trello Clone"
3. **Project ID'yi kopyalayın** (örnek: `67abc123def456`)

#### c) Database ve Collections Oluşturun

**Database Oluşturma:**
1. Sol menüden "Databases" → "Create Database"
2. Database adı: "trello_clone"
3. **Database ID'yi kopyalayın**

**Boards Collection:**
1. "Create Collection" butonuna tıklayın
2. Collection ID: `boards`
3. Attributes ekleyin:
   - `name` (String, required, size: 100)
   - `owner` (String, required, size: 36)
   - `members` (String array, required)
   - `createdAt` (Datetime, required)

**Lists Collection:**
1. "Create Collection" 
2. Collection ID: `lists`
3. Attributes:
   - `boardId` (String, required, size: 36)
   - `title` (String, required, size: 100)
   - `order` (Integer, required)
   - `createdAt` (Datetime, required)

**Cards Collection:**
1. "Create Collection"
2. Collection ID: `cards`
3. Attributes:
   - `listId` (String, required, size: 36)
   - `title` (String, required, size: 200)
   - `description` (String, optional, size: 1000)
   - `dueDate` (Datetime, optional)
   - `labels` (String, optional, size: 500)
   - `checklists` (String, optional, size: 1000)
   - `assignedUsers` (String array, optional)
   - `attachments` (String array, optional)
   - `createdAt` (Datetime, required)

#### d) Permissions Ayarları

Her collection için:
- Settings → Permissions
- Add: Users (Create)
- Add: Users (Read)
- Add: Users (Update)
- Add: Users (Delete)

#### e) Authentication Ayarları

1. Sol menüden "Auth" → "Providers"
2. "Email" provider'ı aktif edin
3. (Opsiyonel) Platform ekleyin (localhost)

### 3. Environment Variables

Proje kök dizininde `.env.local` dosyası oluşturun:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id_here
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards
```

**ÖNEMLİ:** `your_project_id_here` ve `your_database_id_here` yerine gerçek ID'lerinizi yazın!

### 4. Uygulamayı Başlatın

```bash
npm run dev
```

Uygulama http://localhost:3000 adresinde çalışacaktır.

## 🔧 Sorun Giderme

### "The requested route was not found" Hatası

Bu hata, Appwrite endpoint veya project ID'nin yanlış olmasından kaynaklanır.

**Çözüm:**
1. `.env.local` dosyasını kontrol edin
2. Project ID'nin doğru olduğundan emin olun
3. Serveri yeniden başlatın: `npm run dev`

### "Document not found" Hatası

Collections oluşturulmamıştır.

**Çözüm:**
APPWRITE_SETUP.md dosyasını takip ederek collections oluşturun.

## 📝 Önemli Notlar

1. Collection ID'ler **tam olarak** `boards`, `lists`, `cards` olmalı
2. Environment variable'lar `NEXT_PUBLIC_` ile başlamalı
3. Serveri değişiklik sonrası yeniden başlatın
4. Permissions ayarları kritik - Users group'a tüm izinleri verin

## 🎉 Test

1. http://localhost:3000 adresine gidin
2. "Kayıt Ol" butonuna tıklayın
3. Test hesabı oluşturun
4. İlk tahtanızı oluşturun
5. Listeler ve kartlar ekleyin
6. Drag & drop özelliğini test edin
