# 🚀 Trello Clone - Appwrite Kolay Kurulum

## 1️⃣ Database Oluşturma

**Appwrite Console'da:**

1. Sol menüden **"Databases"** → **"Create Database"**
2. Database Adı: `trello_clone`
3. **Database ID'yi kopyalayın** (örn: `67abc123def456`)

## 2️⃣ Collections Oluşturma

### Boards Collection

1. **"Create Collection"** tıklayın
2. Collection ID: `boards`
3. Collection Name: `Boards`
4. **Attributes ekleyin:**

```
name (String, 100, required)
owner (String, 36, required)
members (String, 36, array=false, required)
createdAt (Datetime, required)
```

### Lists Collection

1. **"Create Collection"** tıklayın
2. Collection ID: `lists`
3. Collection Name: `Lists`
4. **Attributes:**

```
boardId (String, 36, required)
title (String, 100, required)
order (Integer, required)
createdAt (Datetime, required)
```

### Cards Collection

1. **"Create Collection"** tıklayın
2. Collection ID: `cards`
3. Collection Name: `Cards`
4. **Attributes:**

```
listId (String, 36, required)
title (String, 200, required)
description (String, 1000, optional)
dueDate (Datetime, optional)
labels (String, 500, optional)
checklists (String, 1000, optional)
assignedUsers (String, 36, array=true, optional)
attachments (String, 36, array=true, optional)
createdAt (Datetime, required)
```

## 3️⃣ Permissions (İZİNLER) - ÇOK ÖNEMLİ!

**Her collection için:**

1. **Settings** → **Permissions** sekmesine gidin
2. **Add** butonuna tıklayın
3. **Users** grubunu seçin
4. İzinleri seçin:
   - ✅ Create
   - ✅ Read
   - ✅ Update
   - ✅ Delete
5. **Update** butonuna tıklayın

## 4️⃣ Authentication Ayarları

1. Sol menüden **"Auth"** → **"Providers"**
2. **"Email"** provider'ı bulun
3. **Enable** butonuna tıklayın

## 5️⃣ .env.local Dosyası Oluşturun

Proje kök dizininde `.env.local` dosyası oluşturun:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://sunday.trackltup.com/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=69014484000b6c709dd7
NEXT_PUBLIC_APPWRITE_DATABASE_ID=BURAYA_DATABASE_ID_YAZ
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards
```

**ÖNEMLİ:** `BURAYA_DATABASE_ID_YAZ` yerine gerçek Database ID'yi yazın!

## 6️⃣ Uygulamayı Başlatın

```bash
npm install
npm run dev
```

## ✅ Test

1. http://localhost:3000 adresine gidin
2. "Kayıt Ol" butonuna tıklayın
3. Email ve şifre girin
4. İlk tahtanızı oluşturun
5. Listeler ve kartlar ekleyin

## 🔧 Sorun Giderme

### "Collection not found" Hatası
→ Collections oluşturulmamış. APPWRITE_KURULUM.md'yi takip edin.

### "Permission denied" Hatası  
→ Permissions ayarlanmamış. Adım 3'ü tekrar yapın.

### "Project not found" Hatası
→ Project ID yanlış. Appwrite Console'dan Project ID'yi kontrol edin.

### "Unauthorized" Hatası
→ Email provider aktif değil. Adım 4'ü kontrol edin.
