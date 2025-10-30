const fs = require('fs');
const path = require('path');

console.log('🚀 Trello Clone Kurulum\n');

// .env.local dosyasını kontrol et
const envPath = path.join(__dirname, '.env.local');

if (fs.existsSync(envPath)) {
  console.log('✅ .env.local dosyası mevcut');
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  if (envContent.includes('your_project_id_here') || envContent.includes('your_database_id_here')) {
    console.log('\n⚠️  UYARI: .env.local dosyasında placeholder değerler var!');
    console.log('Lütfen aşağıdaki adımları takip edin:\n');
    console.log('1. Appwrite Console\'a gidin: https://cloud.appwrite.io');
    console.log('2. Proje oluşturun ve Project ID\'yi alın');
    console.log('3. Database oluşturun ve Database ID\'yi alın');
    console.log('4. .env.local dosyasındaki placeholder\'ları gerçek ID\'lerle değiştirin\n');
    console.log('Detaylı kurulum için KURULUM.md dosyasını okuyun.\n');
  } else {
    console.log('✅ Environment variables ayarlanmış');
  }
} else {
  console.log('📝 .env.local dosyası oluşturuluyor...\n');
  
  const envContent = `# Appwrite Configuration
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=your_project_id_here
NEXT_PUBLIC_APPWRITE_DATABASE_ID=your_database_id_here
NEXT_PUBLIC_APPWRITE_COLLECTION_BOARDS=boards
NEXT_PUBLIC_APPWRITE_COLLECTION_LISTS=lists
NEXT_PUBLIC_APPWRITE_COLLECTION_CARDS=cards`;

  fs.writeFileSync(envPath, envContent);
  
  console.log('✅ .env.local dosyası oluşturuldu\n');
  console.log('📖 Lütfen KURULUM.md dosyasını okuyarak Appwrite ayarlarını yapın\n');
}

console.log('Sonraki adımlar:');
console.log('1. npm install - Bağımlılıkları yükleyin');
console.log('2. .env.local dosyasındaki ID\'leri güncelleyin');
console.log('3. npm run dev - Uygulamayı başlatın');
console.log('\nDetaylı bilgi: KURULUM.md\n');
