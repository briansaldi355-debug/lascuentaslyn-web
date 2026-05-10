const playwright = require('playwright');
const fs = require('fs');
const path = require('path');

async function scrapeInstagram(username) {
  const browser = await playwright.chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log(`🔍 Descargando perfil de @${username}...`);
    await page.goto(`https://www.instagram.com/${username}/`, {
      waitUntil: 'networkidle',
      timeout: 30000
    });

    // Esperar a que cargue el contenido
    await page.waitForTimeout(3000);

    // Extraer datos del perfil
    const profileData = await page.evaluate(() => {
      const getTextContent = (selector) => {
        const el = document.querySelector(selector);
        return el ? el.textContent.trim() : null;
      };

      return {
        fullName: getTextContent('header h1'),
        bio: getTextContent('header p:last-of-type'),
        profilePic: document.querySelector('img[alt*="profile"]')?.src || null,
        followersText: document.body.innerText,
      };
    });

    console.log('✅ Datos descargados:');
    console.log(profileData);

    // Guardar datos
    const assetsDir = path.join(__dirname, 'assets');
    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }

    fs.writeFileSync(
      path.join(assetsDir, 'profile-data.json'),
      JSON.stringify(profileData, null, 2)
    );

    console.log('✅ Datos guardados en assets/profile-data.json');

    return profileData;

  } catch (error) {
    console.error('❌ Error al descargar Instagram:', error.message);
    return null;
  } finally {
    await browser.close();
  }
}

const username = process.argv[2] || 'estudiocontableln';
scrapeInstagram(username).then(data => {
  if (data) {
    console.log('\n✅ Scraping completado exitosamente');
  } else {
    console.log('\n⚠️ Hubo problemas al descargar el perfil');
  }
  process.exit(0);
});
