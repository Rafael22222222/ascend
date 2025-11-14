// Script to start Next.js dev server and ngrok tunnel
const { spawn } = require('child_process');
const os = require('os');

console.log('🚀 Starting Next.js dev server and ngrok tunnel...\n');

// Start Next.js dev server
const nextjs = spawn('npm', ['run', 'dev:network'], {
  stdio: 'inherit',
  shell: true
});

// Wait a bit for Next.js to start, then start ngrok
setTimeout(() => {
  console.log('\n🌐 Starting ngrok tunnel...\n');
  console.log('📋 Make sure ngrok is installed: https://ngrok.com/download\n');
  
  const ngrok = spawn('ngrok', ['http', '3000'], {
    stdio: 'inherit',
    shell: true
  });

  ngrok.on('error', (err) => {
    console.error('\n❌ Error starting ngrok:', err.message);
    console.log('\n💡 Install ngrok:');
    console.log('   1. Download from: https://ngrok.com/download');
    console.log('   2. Or install via: npm install -g ngrok');
    console.log('\n   Then run this script again.\n');
  });

  process.on('SIGINT', () => {
    console.log('\n\n🛑 Stopping servers...');
    nextjs.kill();
    ngrok.kill();
    process.exit();
  });
}, 3000);

process.on('SIGINT', () => {
  console.log('\n\n🛑 Stopping server...');
  nextjs.kill();
  process.exit();
});


