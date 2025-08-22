const els = {
  card: document.getElementById('wifi-card'),
  ssid: document.getElementById('ssid'),
  security: document.getElementById('security'),
  password: document.getElementById('password'),
  togglePass: document.getElementById('togglePass'),
  copyPass: document.getElementById('copyPass'),
  btnMobile: document.getElementById('btnMobileconfig'),
  btnWinXml: document.getElementById('btnWinXml'),
  btnWinBat: document.getElementById('btnWinBat'),
  loading: document.getElementById('loading'),
  error: document.getElementById('error'),
  buildTime: document.getElementById('buildTime'),
  androidHelp: document.getElementById('btnAndroidHelp'),
  dlg: document.getElementById('androidDialog'),
  dlgSsid: document.getElementById('dlgSsid'),
  closeDialog: document.getElementById('closeDialog'),
};

els.buildTime.textContent = new Date().toLocaleString();
setInterval(() => location.reload(), 5 * 60 * 1000);

async function loadConfig() {
  try {
    const res = await fetch('config.json?nocache=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const cfg = await res.json();
    if (!cfg.ssid || !cfg.password) throw new Error('Faltan campos en config.json');
    render(cfg);
  } catch (e) {
    console.error(e);
    els.loading.classList.add('hidden');
    els.error.classList.remove('hidden');
  }
}

function render(cfg) {
  els.ssid.textContent = cfg.ssid;
  els.security.textContent = cfg.security || 'WPA2';
  els.password.value = cfg.password;
  els.dlgSsid.textContent = cfg.ssid;

  els.loading.classList.add('hidden');
  els.card.classList.remove('hidden');

  els.togglePass.addEventListener('click', () => {
    els.password.type = (els.password.type === 'password') ? 'text' : 'password';
  });

  els.copyPass.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(cfg.password);
      notify('Contraseña copiada al portapapeles.');
    } catch {
      notify('No se pudo copiar automáticamente. Selecciona y copia manualmente.');
    }
  });

  els.btnMobile.addEventListener('click', () => downloadMobileconfig(cfg));
  els.btnWinXml.addEventListener('click', () => downloadWindowsXml(cfg));
  els.btnWinBat.addEventListener('click', () => downloadWindowsBat(cfg));

  els.androidHelp.addEventListener('click', () => els.dlg.showModal());
  els.closeDialog.addEventListener('click', () => els.dlg.close());
}

function notify(msg) {
  const div = document.createElement('div');
  div.textContent = msg;
  div.style.position = 'fixed';
  div.style.left = '50%';
  div.style.bottom = '20px';
  div.style.transform = 'translateX(-50%)';
  div.style.background = '#1a2447';
  div.style.color = '#e2e8f0';
  div.style.padding = '10px 14px';
  div.style.border = '1px solid #3f5bd4';
  div.style.borderRadius = '10px';
  div.style.boxShadow = '0 6px 20px rgba(0,0,0,.3)';
  div.style.zIndex = 9999;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 2200);
}

function uuidv4() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const toHex = (n) => n.toString(16).padStart(2,'0');
  const b = Array.from(bytes, toHex).join('');
  return `${b.slice(0,8)}-${b.slice(8,12)}-${b.slice(12,16)}-${b.slice(16,20)}-${b.slice(20)}`;
}

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime || 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 0);
}

function mapAppleEncryption(sec) {
  const s = (sec || '').toUpperCase();
  if (s.includes('WPA3')) return 'WPA3';
  return 'WPA';
}

function mapWindowsAuth(sec) {
  const s = (sec || '').toUpperCase();
  if (s.includes('WPA3')) return 'WPA3SAE';
  if (s.includes('WPA2')) return 'WPA2PSK';
  return 'WPAPSK';
}

function sanitizeXml(str) {
  return str.replace(/[<>&'"]/g, (c) => ({'<':'&lt;','>':'&gt;','&':'&amp;',\"'\":'&apos;','\"':'&quot;'}[c]));
}

function buildMobileconfig(cfg) {
  const enc = mapAppleEncryption(cfg.security);
  const wifiUUID = uuidv4();
  const rootUUID = uuidv4();
  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>PayloadContent</key><array><dict>
    <key>AutoJoin</key><true/>
    <key>EncryptionType</key><string>${enc}</string>
    <key>HIDDEN_NETWORK</key><${cfg.hidden ? 'true' : 'false'}/>
    <key>Password</key><string>${sanitizeXml(cfg.password)}</string>
    <key>PayloadDisplayName</key><string>Wi‑Fi ${sanitizeXml(cfg.ssid)}</string>
    <key>PayloadIdentifier</key><string>com.wifi.portal.${wifiUUID}</string>
    <key>PayloadType</key><string>com.apple.wifi.managed</string>
    <key>PayloadUUID</key><string>${wifiUUID}</string>
    <key>PayloadVersion</key><integer>1</integer>
    <key>ProxyType</key><string>None</string>
    <key>SSID_STR</key><string>${sanitizeXml(cfg.ssid)}</string>
  </dict></array>
  <key>PayloadDisplayName</key><string>${cfg.org || 'Wi‑Fi Portal'}</string>
  <key>PayloadDescription</key><string>Perfil para configurar la red Wi‑Fi ${sanitizeXml(cfg.ssid)}. Generado ${now}.</string>
  <key>PayloadIdentifier</key><string>com.wifi.portal.root.${rootUUID}</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadUUID</key><string>${rootUUID}</string>
  <key>PayloadVersion</key><integer>1</integer>
</dict></plist>`;
}

function buildWindowsXml(cfg) {
  const auth = mapWindowsAuth(cfg.security);
  return `<?xml version="1.0"?>
<WLANProfile xmlns="http://www.microsoft.com/networking/WLAN/profile/v1">
  <name>${sanitizeXml(cfg.ssid)}</name>
  <SSIDConfig>
    <SSID><name>${sanitizeXml(cfg.ssid)}</name></SSID>
  </SSIDConfig>
  <connectionType>ESS</connectionType>
  <connectionMode>auto</connectionMode>
  <MSM>
    <security>
      <authEncryption>
        <authentication>${auth}</authentication>
        <encryption>AES</encryption>
        <useOneX>false</useOneX>
      </authEncryption>
      <sharedKey>
        <keyType>passPhrase</keyType>
        <protected>false</protected>
        <keyMaterial>${sanitizeXml(cfg.password)}</keyMaterial>
      </sharedKey>
    </security>
  </MSM>
</WLANProfile>`;
}

function buildWindowsBat(cfg) {
  const lines = [
    '@echo off',
    'setlocal',
    'echo Agregando perfil Wi‑Fi...',
    'set SCRIPT_DIR=%~dp0',
    'set PROFILE=%SCRIPT_DIR%wifi.xml',
    'if not exist "%PROFILE%" (',
    '  echo No se encontro wifi.xml en la misma carpeta.',
    '  echo Coloca este .bat junto a wifi.xml y vuelve a intentar.',
    '  pause',
    '  exit /b 1',
    ')',
    'netsh wlan add profile filename="%PROFILE%" user=all',
    f'netsh wlan connect name="{ "SSID_PLACEHOLDER" }"',
    'echo Listo. Si no conecta de inmediato, abre Configuracion > Red e Internet > Wi‑Fi.',
    'pause'
  ];
  return lines.join('\\r\\n').replace("SSID_PLACEHOLDER", cfg.ssid.replace('"','\\"'));
}

function downloadMobileconfig(cfg) {
  const content = buildMobileconfig(cfg);
  download(`wifi-${cfg.ssid}.mobileconfig`, content, 'application/x-apple-aspen-config');
}

function downloadWindowsXml(cfg) {
  const content = buildWindowsXml(cfg);
  download('wifi.xml', content, 'application/xml');
}

function downloadWindowsBat(cfg) {
  const content = buildWindowsBat(cfg);
  download('add-wifi.bat', content, 'application/x-bat');
}

loadConfig();
