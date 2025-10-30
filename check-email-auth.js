const { Client, Account } = require('appwrite');

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://sunday.trackltup.com/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '69014484000b6c709dd7';

console.log('🔐 Email Authentication Kontrolü\n');
console.log(`Endpoint: ${endpoint}`);
console.log(`Project ID: ${projectId}\n`);

const client = new Client();
client.setEndpoint(endpoint).setProject(projectId);

const account = new Account(client);

async function checkEmailAuth() {
  try {
    console.log('📧 Email authentication test ediliyor...\n');
    
    // Test email ile kayıt denemesi (bu başarısız olur ama hata mesajından durumu anlarız)
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'Test123456';
    
    try {
      await account.create('unique()', testEmail, testPassword, 'Test User');
      console.log('✅ Email authentication AKTİF!');
      console.log('   Test kullanıcısı oluşturuldu (sonrasında silebilirsiniz).\n');
      
      // Test kullanıcısını silmeye çalışalım (admin key gerekebilir)
      console.log('⚠️  Not: Test kullanıcısı oluşturuldu, Appwrite Console\'dan silebilirsiniz.\n');
    } catch (err) {
      if (err.code === 401) {
        console.log('❌ Email authentication AKTİF DEĞİL!');
        console.log('\n🔧 ÇÖZÜM:');
        console.log('1. https://sunday.trackltup.com adresine gidin');
        console.log('2. Auth → Settings → Providers → Email');
        console.log('3. "Enable" butonuna tıklayın');
        console.log('4. "Update" / "Save" yapın\n');
      } else if (err.code === 409) {
        // Bu email zaten kullanılıyor demek, auth çalışıyor demektir
        console.log('✅ Email authentication AKTİF!');
        console.log('   (Test email zaten mevcut, bu authentication\'ın çalıştığını gösterir)\n');
      } else if (err.message && err.message.includes('Invalid credentials') || err.message.includes('unauthorized')) {
        console.log('❌ Email authentication AKTİF DEĞİL!');
        console.log('\n🔧 ÇÖZÜM:');
        console.log('1. https://sunday.trackltup.com → Auth → Settings');
        console.log('2. Email provider\'ı aktif edin\n');
      } else {
        console.log(`⚠️  Beklenmeyen hata: ${err.message}`);
        console.log(`   Kod: ${err.code || 'Yok'}\n`);
      }
    }
    
    // Email+Password session oluşturmayı test et
    console.log('🔑 Login test ediliyor...');
    try {
      // Bu test için geçersiz bir email/şifre kullanıyoruz
      // Eğer "provider not enabled" hatası alırsak auth kapalı demektir
      await account.createEmailPasswordSession('test@invalid.com', 'invalidpass');
    } catch (err) {
      if (err.code === 401 && (err.message.includes('Invalid credentials') || err.message.includes('unauthorized'))) {
        console.log('✅ Login endpoint çalışıyor (invalid credentials beklenen durum)');
        console.log('   → Email authentication aktif!\n');
      } else if (err.code === 401 || err.message.includes('authentication')) {
        console.log('❌ Login endpoint\'i çalışmıyor');
        console.log('   → Email authentication aktif değil olabilir\n');
      } else {
        console.log(`   → ${err.message}\n`);
      }
    }
    
    console.log('📝 SONUÇ:');
    console.log('Email authentication durumunu kontrol etmek için:');
    console.log('1. https://sunday.trackltup.com → Auth → Settings → Providers');
    console.log('2. Email provider\'ın "Enabled" olduğundan emin olun');
    console.log('3. Login ve Registration seçeneklerinin açık olduğunu kontrol edin\n');
    
  } catch (error) {
    console.error('\n❌ HATA:', error.message);
    console.log(`   Kod: ${error.code || 'Yok'}\n`);
    
    if (error.code === 401) {
      console.log('🔧 Email authentication muhtemelen aktif değil!');
      console.log('   APPWRITE_SETUP.md veya EMAIL_AUTH_AKTIF.md dosyalarını kontrol edin.\n');
    }
  }
}

checkEmailAuth();


