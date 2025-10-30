# 🔐 Email Authentication Aktif Etme - 1 Dakika

## Şu An Karşılaştığınız Hata:
```
Email authentication aktif değil!
```

## ✅ HIZLI ÇÖZÜM (3 Adım)

### 1. Appwrite Console'a Gidin

https://sunday.trackltup.com → **Login**

### 2. Email Provider'ı Aktif Edin

**Appwrite Console'da:**

1. Sol menüden **"Auth"** (veya **"Authentication"**) tıklayın
2. **"Settings"** veya **"Providers"** bölümüne gidin
3. **"Email"** provider'ını bulun
4. Sağ taraftaki toggle'ı açın veya **"Enable"** butonuna tıklayın
5. **"Update"** veya **"Save"** butonuna tıklayın

**Görünüm:**
```
┌─────────────────────────────────┐
│  Email Provider                 │
│  ⚪ Disabled    ✅ Enabled     │  ← Bu toggle'ı açın
└─────────────────────────────────┘
```

### 3. Test Edin

1. Terminal'de: `npm run dev`
2. http://localhost:3000 → **"Kayıt Ol"**
3. Email ve şifre girin
4. Artık çalışmalı! ✅

---

## 🔍 Hala Hata Alıyorum

**401 Unauthorized hatası:**
- Email provider aktif değil → Yukarıdaki adımları tekrar yapın
- Platform eklenmemiş olabilir → Şu adımları izleyin:

### Platform Ekleme (Opsiyonel ama Önerilen)

1. **Auth** → **Platforms** (veya **Platform Add**)
2. **"Add Platform"** → **"Web"** seçin
3. **Platform Name:** `Localhost`
4. **Hosts:** `localhost`
5. **"Save"**

### Email Verification Kapatın (Test İçin)

1. **Email** provider ayarlarında
2. **"Email Verification"** seçeneğini kapatın (test için)

---

## ✅ Kontrol Listesi

- [ ] Auth → Settings → Email → **Enabled** ✓
- [ ] Platform eklediniz mi? (Opsiyonel)
- [ ] .env.local dosyası var mı? (Database ID doğru mu?)
- [ ] Server'i yeniden başlattınız mı? (`npm run dev`)

---

## 🎯 Sonraki Adımlar

Email authentication aktif ettikten sonra:

1. Uygulamayı yeniden başlatın: `npm run dev`
2. http://localhost:3000
3. "Kayıt Ol" ile test hesabı oluşturun
4. İlk tahtanızı oluşturun!

**Sorun?** 
- APPWRITE_KURULUM.md → Collections kurulumu
- ENV_OLUSTUR.md → Database ID ayarları

