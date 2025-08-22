# Wi‑Fi Portal (estático)

Página simple para compartir la **clave vigente** de tu Wi‑Fi y ofrecer descargas para **iOS/macOS (.mobileconfig)** y **Windows (wifi.xml + .bat)**. Pensado para publicar en **GitHub Pages** o cualquier hosting estático.

> **¿Por qué esto?** Cuando cambias la contraseña del Wi‑Fi periódicamente, no quieres reimprimir el QR cada vez. En su lugar, compartes **un enlace/QR fijo** a esta página; solo actualizas `config.json` y listo.

## ✨ Cómo usar

1. **Edita `config.json`** con tu SSID y contraseña:
   ```json
   {
     "ssid": "MiRedWiFi",
     "password": "nueva-clave",
     "security": "WPA2",
     "hidden": false,
     "org": "Mi Hogar"
   }
   ```
   - `security`: admite `"WPA"`, `"WPA2"` o `"WPA3"` (según tu router).
   - `hidden`: `true` si la red está oculta.
2. Sube estos archivos a un repositorio en GitHub.
3. Activa **GitHub Pages** (Settings → Pages → Source: Deploy from a branch, luego selecciona la rama).
4. Comparte el **enlace público**. (Opcional: genera **un QR estático** que apunte a ese enlace).

> La página usa `fetch('config.json?nocache=...')` + cabeceras para **evitar caché** y se **auto-refresca** cada 5 min.

## 📲 Dispositivos

- **iOS / iPadOS / macOS**: descarga e instala el `.mobileconfig`. El sistema pedirá confirmaciones, normal.
- **Windows 10/11**: descarga `wifi.xml` y `add-wifi.bat`; ponlos en la misma carpeta; ejecuta el `.bat` como Admin.
- **Android**: por seguridad del sistema, el navegador **no puede autoconectar**. Copia la clave y conéctate desde Ajustes.

## ⚠️ Seguridad

- Los archivos `.mobileconfig` y `wifi.xml` incluyen la **contraseña en texto claro**, porque es la forma en que estos sistemas la importan. Compártelos solo con quien corresponda.
- Considera usar **portal cautivo**, **vouchers** o **WPA2/WPA3‑Enterprise** si necesitas mejores prácticas de rotación y control de acceso.

## 🛠 Desarrollo

- **Sin dependencias**. HTML, CSS y JS puros.
- Si cambias la clave con mucha frecuencia, puedes automatizar el despliegue de `config.json` con un bot o acción de CI/CD.

— Hecho para rotación de claves sin volver a imprimir QR.
