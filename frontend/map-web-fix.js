const { readFile, writeFile, copyFile } = require('fs').promises;
const path = require('path');

async function fixMaps() {
  console.log('📦 Patching react-native-maps for web compatibility...');
  const modulePath = path.join(__dirname, 'node_modules/react-native-maps');
  
  try {
    // Create an empty module for web builds
    await writeFile(`${modulePath}/lib/index.web.js`, 'module.exports = {}', 'utf-8');
    
    // Update package.json to point to the web version
    const pkg = JSON.parse(await readFile(`${modulePath}/package.json`));
    pkg['react-native'] = 'lib/index.js';
    pkg['main'] = 'lib/index.web.js';
    
    await writeFile(`${modulePath}/package.json`, JSON.stringify(pkg, null, 2), 'utf-8');
    console.log('✅ Web patch applied successfully!');
  } catch (err) {
    console.error('❌ Failed to apply patch. Ensure node_modules exists.');
  }
}

fixMaps();