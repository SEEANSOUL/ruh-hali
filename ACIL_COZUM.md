# 🚨 ACİL ÇÖZÜM - 404 Collection Not Found

## Sorun
```
Collection with the requested ID could not be found.
```

Bu hata, Appwrite'da Database ve Collections oluşturulmamış demektir.

## Hızlı Çözüm (5 dakika)

### 1. Appwrite Console'a Gidin
https://sunday.trackltup.com → Login

### 2. Database Oluşturun

1. **Sol menü:** "Databases"
2. **"Create Database"** butonuna tıklayın
3. **Database Name:** `trello_clone`
4. **Database ID'yi kopyalayın** (örn: `67abc123def456`)

### 3. Collections Oluşturun

Aşağıdaki 3 collection'ı oluşturun:

#### a) boards Collection

1. **"Create Collection"** butonuna tıklayın
2. **Collection ID:** `boards` (tam olarak bu şekilde)
3. **Collection Name:** `Boards`
4. **Attributes ekleyin:**

   ```
   name (String, size: 100, required)
   owner (String, size: 36, required)
   members (String, size: 36, array=true, required)
   createdAt (Datetime, required)
   ```

5. **Permissions:**
   - Add → Users → Create, Read, Update, Delete
   - "Update" butonuna tıklayın

#### b) lists Collection

1. **"Create Collection"**
2. **Collection ID:** `lists`
3. **Collection Name:** `Lists`
4. **Attributes:**

   ```
   boardId (String, size: 36, required)
   title (String, size: 100, required)
   order (Integer, required)
   createdAt (Datetime, required)
   ```

5. **Permissions:** Users (Create, Read, Update, Delete)

#### c) cards Collection

1. **"Create Collection"**
2. **Collection ID:** `cards`
3. **Collection Name:** `Cards`
4. **Attributes:**

   ```
   listId (String, size: 36, required)
   title (String, size: 200, required)
   description (String, size: 1000, optional)
   dueDate (Datetime, optional)
   labels (String, size: 500, optional)
   checklists (String, size: 1000, optional)
   assignedUsers (String, size: 36, array=true, optional)
   attachments (String, size: 36, array=true, optional)
   createdAt (Datetime, required)
   ```

5. **Permissions:** Users (Create, Read, Update, Delete)

### 4. .env.local Dosyasını Güncelleyin

Proje kök dizininde `.env.local` dosyasını açın ve düzenleyin:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://sunday.trackltup.com/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=69014484000b6c709dd7
NEXT_PUBLIC_APPWRITE_DATABASE_ID=BURAYA_DATABASE_ID_YAZ
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards
```

**ÖNEMLİ:** `BURAYA_DATABASE_ID_YAZ` yerine Adım 2'de kopyaladığınız Database ID'yi yazın!

### 5. Uygulamayı Yeniden Başlatın

```bash
npm run dev
```

### 6. Test Edin

1. http://localhost:3000
2. "Yeni Tahta Oluştur" butonuna tıklayın
3. Artık hata almamalısınız! ✅

## ⚠️ Önemli Notlar

1. **Collection ID'ler tam olarak:** `boards`, `lists`, `cards` olmalı
2. **Database ID** doğru `.env.local` dosyasında olmalı
3. **Permissions** her collection için MUTLAKA ayarlanmalı

## 🔧 Kontrol Edin

Appwrite bağlantısını kontrol etmek için:

```bash
npm run check-appwrite
```

Bu komut database ve collections'ın var olup olmadığını kontrol eder.

## 📚 Detaylı Bilgi

- **APPWRITE_KURULUM.md** → Tüm detaylar
- **AUTHENTICATION_KURULUMU.md** → Login/Register ayarları

---

**ÖZET:** Database ve 3 collection (boards, lists, cards) oluşturun. 5 dakikada çözülür! 🚀
