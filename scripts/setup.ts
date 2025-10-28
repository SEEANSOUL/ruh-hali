/**
 * Setup Script
 * Bu script proje kurulumunu kolaylaştırır
 */

import * as fs from 'fs';
import * as path from 'path';

console.log('🎭 MoodMatch Setup Script');
console.log('=========================\n');

// 1. .env dosyası kontrolü
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📝 .env dosyası oluşturuluyor...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env dosyası oluşturuldu');
    console.log('⚠️  Lütfen .env dosyasını düzenleyin!\n');
  } else {
    console.log('❌ .env.example dosyası bulunamadı!');
  }
} else {
  console.log('✅ .env dosyası mevcut\n');
}

// 2. Collections oluşturma
console.log('📦 Appwrite collections oluşturmak için:');
console.log('   npm run setup:collections\n');

console.log('✨ Setup tamamlandı!');
console.log('\nSonraki adımlar:');
console.log('1. .env dosyasını düzenleyin');
console.log('2. npm run setup:collections (Appwrite collections oluştur)');
console.log('3. npm run dev (Development server başlat)');
console.log('4. npm run socket (Socket.io server başlat)');
