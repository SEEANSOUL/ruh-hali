# 🔐 Authentication (Giriş) Kurulumu - ÇOK ÖNEMLİ!

## ❌ Hata: 401 Unauthorized

Bu hata, Appwrite'da Email authentication provider'ının aktif olmadığını gösterir.

## ✅ Çözüm Adımları

### 1. Appwrite Console'a Giriş Yapın

1. https://sunday.trackltup.com adresine gidin
2. Login olun

### 2. Authentication Provider'ı Aktif Edin

**Adımlar:**

1. Sol menüden **"Auth"** sekmesine tıklayın
2. **"Settings"** (veya **"Providers"**) bölümüne gidin
3. **"Email"** provider'ı bulun
4. **"Enable"** veya **"Activate"** butonuna tıklayın
5. Ayarlar:
   - ✅ **Enable Provider**: Açık olsun
   - ✅ **Email Verification**: İstediğiniz gibi ayarlayın (test için kapatabilirsiniz)
   - ✅ **Login**: Aktif
   - ✅ **Registration**: Aktif

### 3. Platform Ekleme (Opsiyonel)

Eğer localhost için izin gerekiyorsa:

1. **"Auth"** → **"Platforms"** (veya **"Platform Add"**)
2. **"Add Platform"** butonuna tıklayın
3. **"Web"** seçin
4. **Platform Name**: `Local Development`
5. **Hosts**: 
   ```
   localhost
   http://localhost:3000
   ```
6. **"Save"** butonuna tıklayın

### 4. Test Kullanıcısı Oluşturma (Opsiyonel)

İsterseniz manuel test kullanıcısı oluşturabilirsiniz:

1. **"Auth"** → **"Users"**
2. **"Create User"** butonuna tıklayın
3. **Email**: test@example.com
4. **Password**: Test123456
5. **Name**: Test User

### 5. Uygulamayı Yeniden Başlatın

```bash
npm run dev
```

### 6. Test Edin

1. http://localhost:3000 adresine gidin
2. "Kayıt Ol" butonuna tıklayın
3. Email ve şifre girin
4. Artık 401 hatası almamalısınız! ✅

## 🔍 Sorun Giderme

### Hala 401 Hatası Alıyorum

**Kontrol Listesi:**

- [ ] Email provider aktif mi? (Settings → Providers → Email → Enable)
- [ ] Platform eklediniz mi? (Auth → Platforms)
- [ ] Project ID doğru mu? (.env.local dosyasını kontrol edin)
- [ ] Email verification kapalı mı? (Test için)

### "Invalid credentials" Hatası

- Email ve şifrenin doğru olduğundan emin olun
- Şifre en az 8 karakter olmalı
- Özel karakter içermemeli

### Database Hatası Alıyorum

Önce Database ve Collections oluşturmalısınız!

→ **APPWRITE_KURULUM.md** dosyasını takip edin

## 📝 Özet

**En önemli adım:** Auth → Settings → Email Provider → **Enable** butonu!

Bu adım olmadan login/register çalışmaz.
