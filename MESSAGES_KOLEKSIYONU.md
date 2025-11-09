# Messages Koleksiyonu Kurulum Rehberi

Palalorelo projesinde board üyeleri arasında gerçek zamanlı sohbeti aktifleştirmek için Appwrite üzerinde `messages` koleksiyonunu yapılandırmanız gerekir. Aşağıdaki adımları izleyerek koleksiyonu oluşturabilir ve gerekli izinleri tanımlayabilirsiniz.

## 1. ENV Değişkenlerini Güncelleyin

`Project-manager-crm` dizininde `.env.local` dosyanıza aşağıdaki satırın yer aldığından emin olun:

```bash
NEXT_PUBLIC_APPWRITE_COLLECTION_MESSAGES=messages
```

> Eğer farklı bir koleksiyon adı tercih ederseniz hem `.env.local` hem de Appwrite konsolundaki koleksiyon adını aynı şekilde güncelleyin.

## 2. Koleksiyon Oluşturma

1. Appwrite Console → **Databases** → ilgili veritabanınızı seçin.
2. **Create Collection** butonuna tıklayıp adı `messages` olacak şekilde yeni bir koleksiyon açın.
3. **Collection ID** olarak `messages` kullanın (veya ENV’de belirttiğiniz değer).

## 3. Zorunlu Öznitelikler

Aşağıdaki attribute’leri **Key Attribute** (gerekli) olarak ekleyin:

| Ad (Key)   | Tip       | Açıklama                                               |
|-----------|-----------|--------------------------------------------------------|
| `boardId` | `string`  | Mesajın ait olduğu board’un ID’si (`boards.$id`).      |
| `senderId`| `string`  | Mesajı yazan kullanıcının Appwrite `$id` değeri.       |
| `senderName` | `string` | Kullanıcının görünen adı.                          |
| `text`    | `string`  | Mesaj içeriği. Uzun metin kabul edecek şekilde ayarlayın.|
| `createdAt` | `datetime` | Mesajın oluşturulma zamanı (ISO format).         |

> `createdAt` alanı istemci tarafından `new Date().toISOString()` ile doldurulur.

## 4. Önerilen Index’ler

Performans için aşağıdaki index’leri ekleyin:

1. `boardId_idx` → `boardId` alanı üzerinde `key` tipi index.
2. `createdAt_idx` → `createdAt` alanı üzerinde `key` tipi index (zaman sıralaması).

## 5. İzinler

Koleksiyon izinlerini, yalnızca board üyelerinin mesaj gönderip okuyabileceği şekilde ayarlamanız gerekir.

### Basit Yaklaşım (Authenticate Kullanıcılar)

- **Read**: `role:users`
- **Create**: `role:users`

Bu yaklaşımda her authenticated kullanıcı mesaj yazabilir; uygulama katmanında board üyeliğini doğruladığımız için pratikte sadece üyeler mesaj gönderebilir.

### Sıkı Yaklaşım (Board Üyeleri)

1. Koleksiyon izinlerini genel `role:users` yerine boş bırakın.
2. Her mesaj oluşturulduğunda `databases.createDocument` çağrısına `permissions` parametresi vererek (örneğin `read: ["user:{memberId}"]`, `write:["user:{memberId}"]`) yalnızca board üyelerini yetkilendirin.

> Sıkı yaklaşım ek geliştirme gerektirir; şimdilik uygulama tarafında kontrol yeterliyse basit yaklaşımı kullanabilirsiniz.

## 6. Test

1. `.env.local` değişikliklerinden sonra Next.js sunucusunu yeniden başlatın.
2. Uygulamayı (`npm run dev`) açın, bir board’a girin ve sol alt köşedeki sohbet butonunu kullanarak mesaj gönderin.
3. Farklı kullanıcı/sekme ile oturum açıp mesajların senkronize olduğunu ve sadece board üyelerinin mesaj yazabildiğini doğrulayın.

---

Kurulum tamam! Artık board üyeleri `messages` koleksiyonunu kullanarak gerçek zamanlı sohbet edebilirler. Sorun yaşarsanız `lib/appwrite.ts` içinde koleksiyon ID’lerini kontrol edin ve Appwrite loglarını inceleyin.

