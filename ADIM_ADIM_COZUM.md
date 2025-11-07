# 🚀 Adım Adım Çözüm - Boards Koleksiyonu Hatası

## Mevcut Durum

✅ Project ID düzeltildi: `69014484000b6c709dd7`  
⚠️  Database ve Collections henüz oluşturulmadı

## Hızlı Çözüm Adımları

### 1️⃣ Appwrite Console'a Giriş Yapın

1. Tarayıcınızda https://sunday.trackltup.com adresine gidin
2. Giriş yapın (email/password)

### 2️⃣ Database Oluşturun

1. Sol menüden **"Databases"** seçin
2. **"Create Database"** butonuna tıklayın
3. **Database Name:** `trello_clone` veya istediğiniz bir isim
4. **Database ID'yi KOPYALAYIN** (ekranın sağında görünecek)
   - Örnek: `67abc123def456789012`
   
### 3️⃣ Database ID'yi .env.local'e Ekleyin

Proje klasörünüzde `.env.local` dosyasını açın ve şu satırı güncelleyin:

```env
NEXT_PUBLIC_APPWRITE_DATABASE_ID=YUKARIDA_KOPYALADIGINIZ_ID
```

**ÖNEMLİ:** Şu anda `.env.local` dosyasında Database ID yanlış. Adım 2'de kopyaladığınız ID'yi buraya yapıştırın!

### 4️⃣ Collections Oluşturun

Aşağıdaki 3 collection'ı oluşturun:

#### 📋 Boards Collection

1. Database sayfasında **"Create Collection"** butonuna tıklayın
2. **Collection ID:** `boards` (TAM OLARAK BÖYLE - büyük/küçük harf önemli!)
3. **Name:** `Boards`
4. **Attributes ekleyin:**

   | Key | Type | Size | Required | Array |
   |-----|------|------|----------|-------|
   | name | String | 100 | ✅ Yes | ❌ No |
   | owner | String | 36 | ✅ Yes | ❌ No |
   | members | String | 36 | ❌ No | ✅ Yes |
   | createdAt | Datetime | - | ✅ Yes | ❌ No |

5. Her attribute'u ekledikten sonra **"Create"** butonuna tıklayın
6. **Permissions ayarlayın:**
   - Collection sayfasında **"Settings"** → **"Permissions"**
   - **"Add"** butonuna tıklayın
   - **"Users"** seçin
   - ✅ Create, ✅ Read, ✅ Update, ✅ Delete işaretleyin
   - **"Update"** butonuna tıklayın

#### 📋 Lists Collection

1. **"Create Collection"** butonuna tıklayın
2. **Collection ID:** `lists`
3. **Name:** `Lists`
4. **Attributes:**

   | Key | Type | Size | Required | Array |
   |-----|------|------|----------|-------|
   | boardId | String | 36 | ✅ Yes | ❌ No |
   | title | String | 100 | ✅ Yes | ❌ No |
   | order | Integer | - | ✅ Yes | ❌ No |
   | createdAt | Datetime | - | ✅ Yes | ❌ No |

5. **Permissions:** Users (Create, Read, Update, Delete)

#### 📋 Cards Collection

1. **"Create Collection"** butonuna tıklayın
2. **Collection ID:** `cards`
3. **Name:** `Cards`
4. **Attributes:**

   | Key | Type | Size | Required | Array |
   |-----|------|------|----------|-------|
   | listId | String | 36 | ✅ Yes | ❌ No |
   | title | String | 200 | ✅ Yes | ❌ No |
   | description | String | 1000 | ❌ No | ❌ No |
   | dueDate | Datetime | - | ❌ No | ❌ No |
   | labels | String | 500 | ❌ No | ❌ No |
   | checklists | String | 1000 | ❌ No | ❌ No |
   | assignedUsers | String | 36 | ❌ No | ✅ Yes |
   | attachments | String | 36 | ❌ No | ✅ Yes |
   | createdAt | Datetime | - | ✅ Yes | ❌ No |

5. **Permissions:** Users (Create, Read, Update, Delete)

### 5️⃣ Sunucuyu Yeniden Başlatın

Terminal'de (Ctrl+C ile durdurduktan sonra):

```bash
npm run dev
```

### 6️⃣ Test Edin

1. Tarayıcıda http://localhost:3000 adresine gidin
2. Giriş yapın veya yeni hesap oluşturun
3. **"Yeni Tahta Oluştur"** butonuna tıklayın
4. Bir isim girin ve tahtayı oluşturun

✅ Artık hata almamalısınız!

## ❗ Önemli Notlar

1. **Collection ID'ler tam olarak:** `boards`, `lists`, `cards` olmalı
2. **Büyük/küçük harf duyarlı!** (`Boards` ❌, `boards` ✅)
3. **Permissions MUTLAKA ayarlanmalı!** Yoksa 403 hatası alırsınız
4. Her attribute eklendikten sonra birkaç saniye bekleyin (indeksleme için)

## 🔍 Doğrulama

Collections'ları doğrulamak için:

```bash
node verify-setup.js
```

Bu komut tüm collection'ların mevcut olup olmadığını kontrol eder.

## 🆘 Hala Hata Alıyorum

### Collection Not Found
- Collection ID'leri tam olarak kontrol edin
- Database ID'si doğru mu?
- `.env.local` dosyasını güncelledikten sonra sunucuyu yeniden başlattınız mı?

### Database Not Found
- Appwrite Console'da Database ID'yi kontrol edin
- `.env.local` dosyasındaki `NEXT_PUBLIC_APPWRITE_DATABASE_ID` doğru mu?

### 401 Unauthorized
- Authentication'ı aktifleştirdiniz mi?
- Email provider'ı aktif mi?

### 403 Forbidden
- Permissions ayarladınız mı?
- Her collection için Users grubuna izin verdiniz mi?

## 📞 Yardım

Detaylı bilgi için diğer dosyalara bakın:
- **ACIL_COZUM.md** - Genel bakış
- **APPWRITE_SETUP.md** - Detaylı kurulum
- **AUTHENTICATION_KURULUMU.md** - Giriş sistemi

---

**Sonraki Adım:** Appwrite Console'a gidin ve yukarıdaki adımları takip edin! 🚀

