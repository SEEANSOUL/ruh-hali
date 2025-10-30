# Appwrite Kurulum Rehberi

## 1. Appwrite Console'a Giriş

1. [Appwrite Cloud](https://cloud.appwrite.io) adresine gidin
2. Hesap oluşturun veya giriş yapın

## 2. Proje Oluşturma

1. Console'da "Create Project" butonuna tıklayın
2. Proje adını girin (örn: "Trello Clone")
3. Project ID'yi kopyalayın
4. `.env.local` dosyasındaki `NEXT_PUBLIC_APPWRITE_PROJECT_ID` değişkenine yapıştırın

## 3. Database Oluşturma

1. Sol menüden "Databases" seçeneğine gidin
2. "Create Database" butonuna tıklayın
3. Database ID'yi kopyalayın
4. `.env.local` dosyasındaki `NEXT_PUBLIC_APPWRITE_DATABASE_ID` değişkenine yapıştırın

## 4. Collections Oluşturma

### Boards Collection

1. Database içinde "Create Collection" butonuna tıklayın
2. Collection ID: `boards`
3. Aşağıdaki attributes'leri ekleyin:

```
name (string, required)
owner (string, required)
members (string[], required)
createdAt (datetime, required)
```

4. Permissions:
   - Create: Users
   - Read: Users
   - Update: Users
   - Delete: Users

### Lists Collection

1. "Create Collection" butonuna tıklayın
2. Collection ID: `lists`
3. Attributes:

```
boardId (string, required)
title (string, required)
order (integer, required)
createdAt (datetime, required)
```

4. Permissions: Users can create, read, update, delete

### Cards Collection

1. "Create Collection" butonuna tıklayın
2. Collection ID: `cards`
3. Attributes:

```
listId (string, required)
title (string, required)
description (string, optional)
dueDate (datetime, optional)
labels (string, optional)
checklists (string, optional)
assignedUsers (string[], optional)
attachments (string[], optional)
createdAt (datetime, required)
```

4. Permissions: Users can create, read, update, delete

## 5. Authentication Ayarları

1. Sol menüden "Auth" seçeneğine gidin
2. "Create Provider" butonuna tıklayın
3. "Email" provider'ını seçin ve aktif edin
4. (Opsiyonel) Platform (Web App) ekleyin

## 6. Realtime Ayarları

1. Her collection için "Settings" → "Realtime" seçeneğine gidin
2. Realtime subscriptions'ı aktif edin

## 7. Son Kontroller

`.env.local` dosyanızın doğru olduğundan emin olun:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id_here
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards
```

## 8. Uygulamayı Başlatma

```bash
npm install
npm run dev
```

Uygulama http://localhost:3000 adresinde çalışacaktır.
