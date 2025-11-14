// Script to get your local IP address for sharing on same network
const os = require('os');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  
  return 'localhost';
}

const ip = getLocalIP();
console.log('\n🌐 Your local IP address:');
console.log(`   ${ip}`);
console.log(`\n📱 Share this URL with friends on the same WiFi:`);
console.log(`   http://${ip}:3000\n`);
console.log('⚠️  Note: This only works if friends are on the same WiFi network.');
console.log('   For friends on different networks, use ngrok or deploy to Vercel.\n');


