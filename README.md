# Palalorelo - Görev Yönetim Uygulaması

Modern, kullanıcı dostu ve gerçek zamanlı çalışan bir Trello klonu. Appwrite altyapısı ile authentication, database ve realtime özellikler sunar.

## 🚀 Özellikler

- **Kullanıcı Authentication**: Appwrite ile güvenli giriş/kayıt sistemi
- **Görev Yönetimi**: Kartlar ve listeler ile organize çalışma
- **Drag & Drop**: Kartları listeler arasında sürükleyip bırakma
- **Gerçek Zamanlı Güncellemeler**: Appwrite Realtime ile anında senkronizasyon
- **Modern UI**: Tailwind CSS ve Framer Motion ile geliştirilmiş arayüz
- **Responsive Design**: Mobil ve desktop uyumlu
- **Etiketler ve Checklistler**: Detaylı görev takibi

## 📋 Gereksinimler

- Node.js 18+ 
- Appwrite Cloud veya Self-hosted instance
- npm veya yarn

## 🛠️ Kurulum

### 1. Projeyi Klonlayın

```bash
git clone <repository-url>
cd trello-clone
```

### 2. Bağımlılıkları Yükleyin

```bash
npm install
```

### 3. Environment Variables

`.env.local` dosyası oluşturun:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id
NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards
```

### 4. Appwrite Kurulumu

#### a) Appwrite Console'da Proje Oluşturun

1. [Appwrite Cloud](https://cloud.appwrite.io) hesabı oluşturun veya self-hosted kullanın
2. Yeni bir proje oluşturun
3. Project ID'yi kopyalayın ve `.env.local` dosyasına ekleyin

#### b) Database ve Collections Oluşturun

Appwrite Console'dan aşağıdaki şema ile collections oluşturun:

**Boards Collection:**
```json
{
  "name": "string",
  "owner": "string",
  "members": "string[]",
  "createdAt": "datetime"
}
```

**Lists Collection:**
```json
{
  "boardId": "string",
  "title": "string",
  "order": "integer",
  "createdAt": "datetime"
}
```

**Cards Collection:**
```json
{
  "listId": "string",
  "title": "string",
  "description": "string",
  "dueDate": "datetime",
  "labels": "string",
  "checklists": "string",
  "assignedUsers": "string[]",
  "attachments": "string[]",
  "createdAt": "datetime"
}
```

#### c) Permissions Ayarlayın

Her collection için:
- Create: Users
- Read: Users
- Update: Users
- Delete: Users

### 5. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Uygulama [http://localhost:3000](http://localhost:3000) adresinde çalışacaktır.

## 🐳 Docker ile Çalıştırma

Uygulamayı konteyner içinde çalıştırmak için hazır bir `Dockerfile` ve `.dockerignore` dosyası bulunmaktadır.

### 1. Docker Görüntüsü Oluşturun

```bash
docker build -t palalorelo .
```

### 2. Konteyneri Başlatın

```bash
docker run -p 3000:3000 --env-file .env.local palalorelo
```

> Not: `.env.local` dosyanızdaki Appwrite kimlik bilgilerini konteynere aktarmak için `--env-file` bayrağını kullanabilirsiniz veya gerekli değişkenleri `-e` parametresiyle tek tek geçebilirsiniz.

### 3. Docker Compose (opsiyonel)

Birden fazla servisi birlikte yönetmek isterseniz aşağıdaki örnek `docker-compose.yml` içeriğini projeye ekleyebilirsiniz:

```yaml
services:
  palalorelo:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env.local
```

Ardından:

```bash
docker compose up --build
```

komutu ile uygulamayı başlatabilirsiniz.

## 📁 Proje Yapısı

```
├── app/
│   ├── components/          # React bileşenleri
│   │   ├── AuthForm.tsx    # Giriş/Kayıt formu
│   │   ├── Board.tsx        # Ana tahta görünümü
│   │   ├── List.tsx         # Liste bileşeni
│   │   ├── Card.tsx         # Kart bileşeni
│   │   ├── BoardsList.tsx   # Tahta listesi
│   │   └── CreateBoardModal.tsx
│   ├── board/
│   │   └── [id]/
│   │       └── page.tsx     # Dinamik tahta sayfası
│   ├── page.tsx             # Ana sayfa
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── lib/
│   └── appwrite.ts          # Appwrite client yapılandırması
├── store/
│   └── boardStore.ts        # Zustand state management
└── .env.local                # Environment variables
```

## 🎨 Teknolojiler

- **Next.js 14**: React framework
- **Appwrite**: Backend ve database
- **Zustand**: State management
- **React Beautiful DnD**: Drag & drop
- **Framer Motion**: Animasyonlar
- **Tailwind CSS**: Styling
- **Lucide React**: Icons
- **date-fns**: Tarih formatlama

## 🔑 Önemli Notlar

1. **Authentication**: Appwrite'da Email/Password authentication aktif olmalı
2. **Realtime**: Collections için realtime subscriptions aktif olmalı
3. **Permissions**: Kullanıcılar kendi oluşturdukları kayıtları okuyup yazabilmeli

## 📝 Kullanım

1. İlk kez kullanımda kayıt olun
2. "Yeni Tahta Oluştur" butonuyla tahta oluşturun
3. Liste ve kartlar ekleyin
4. Drag & drop ile kartları taşıyın
5. Gerçek zamanlı olarak değişiklikleri takip edin

## 🤝 Katkıda Bulunma

Pull request'ler kabul edilir. Büyük değişiklikler için önce issue açın.

## 📄 Lisans

MIT License

## 👨‍💻 Geliştirici

Palalorelo - Modern görev yönetim uygulaması