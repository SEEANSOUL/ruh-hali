# ✅ Email Authentication Durum Kontrolü

## 🚀 Hızlı Kontrol (30 saniye)

### 1. Appwrite Console'a Giriş Yapın
👉 https://sunday.trackltup.com

### 2. Email Authentication Durumunu Kontrol Edin

**Adımlar:**
1. Sol menüden **"Auth"** (veya **"Authentication"**) tıklayın
2. **"Settings"** veya **"Providers"** sekmesine gidin
3. **"Email"** provider'ını bulun

**Email Active mi?**
- ✅ **Yeşil/Açık toggle** = Email authentication **AKTİF** ✓
- ❌ **Gri/Kapalı toggle** = Email authentication **AKTİF DEĞİL** ✗

### 3. Kontrol Görünümü

```
┌──────────────────────────────────────┐
│  📧 Email Provider                    │
│                                       │
│  Status:  ⚪ Disabled  ✅ Enabled    │  ← Buraya bakın!
│                                       │
│  ✅ Login                            │
│  ✅ Registration                      │
│  ⚪ Email Verification (opsiyonel)   │
│                                       │
│  [Update] [Save]                      │
└──────────────────────────────────────┘
```

---

## 🔧 Email Aktif Değilse Ne Yapmalı?

### Tek Tıklama ile Aktif Etme:

1. **Email provider** satırında toggle'ı **açın** (Disabled → Enabled)
2. **"Update"** veya **"Save"** butonuna tıklayın
3. ✅ **Hazır!** Email authentication aktif!

---

## 🧪 Uygulamada Test Etme

Email authentication aktif mi, pasif mi kontrol etmek için:

1. `npm run dev` çalıştırın
2. http://localhost:3000 açın
3. **"Kayıt Ol"** butonuna tıklayın
4. Test email ve şifre girin

**Sonuç:**
- ✅ **Kayıt başarılı** = Email authentication **AKTİF** ✓
- ❌ **"Email authentication aktif değil"** hatası = **AKTİF DEĞİL** ✗

---

## 📋 Kontrol Listesi

Email authentication'ın aktif olduğunu doğrulamak için:

- [ ] Appwrite Console → Auth → Settings → Email → **Enabled** ✓
- [ ] "Login" seçeneği **açık** ✓
- [ ] "Registration" seçeneği **açık** ✓
- [ ] Uygulamada kayıt olmayı denediniz ve çalıştı ✓

---

## ⚠️ Hala Hata Alıyorsanız

**401 Unauthorized hatası alıyorsanız:**
1. Email provider toggle'ının **açık** olduğundan emin olun
2. **"Save"** / **"Update"** butonuna tıkladığınızdan emin olun
3. Sayfayı yenileyin (Ctrl+F5)
4. Uygulamayı yeniden başlatın: `npm run dev`

**"Platform not found" hatası:**
- Auth → Platforms → "Add Platform" → Web → localhost ekleyin

---

**Detaylı kurulum için:** `EMAIL_AUTH_AKTIF.md` dosyasına bakın!


