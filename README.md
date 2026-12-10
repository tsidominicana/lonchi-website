# lonchi-website

Sitio de mercadeo de **Lonchi** (https://lonchi.do), la plataforma de TSI Dominicana para que las cocinas y los caterings vendan el plato del día a las personas de sus empresas cliente. La aplicación vive aparte, en https://app.lonchi.do (repositorio `tsidominicana/lonchi`).

Sitio estático, sin compilar: HTML, CSS y un poco de JavaScript. Se publica con GitHub Pages desde `main` (raíz).

## Verlo en local

```bash
python -m http.server 8791 --directory .
```

Abrir http://127.0.0.1:8791/ (`?noanim` quita las animaciones; Analytics nunca cuenta fuera de `lonchi.do`).

## Qué hay

| Archivo | Qué es |
|---|---|
| `index.html` | Portada: cómo funciona, para la cocina, para quien come, para las empresas, preguntas y contacto |
| `privacidad.html`, `terminos.html` | Páginas legales (borrador, requieren revisión legal) |
| `404.html` | Página no encontrada (`noindex`) |
| `style.css`, `site.js` | Estilos y comportamiento (menú, pestañas, formulario, eventos de Analytics) |
| `assets/marca/` | Logos e iconos, copiados de `lonchi/public/marca` |
| `assets/capturas/` | Capturas reales de la app, retocadas (el script de retoque se guarda fuera del repo porque contiene los nombres originales) |
| `assets/fotos/` | Fotos generadas con IA (Codex) para ilustrar |
| `assets/og-image.jpg` | Tarjeta para compartir (1200×630), sale de `tools/og.html` con `tools/hacer-og.sh` |
| `fonts/nunito-latin.woff2` | Nunito (OFL), la letra de la app |

## Capturas

Salen de las capturas de demostración de la app. El retoque quita el indicador de desarrollo de Next.js, cambia el nombre y el logo de la cocina piloto por «Tu Cocina» y un logo neutro (el sitio no nombra clientes), y las deja en WebP: escritorio a 1280×800 y teléfono a 390×800.

## Antes de publicar

- [ ] OK de Luis a la portada (escritorio y teléfono) y a los textos legales.
- [x] Formulario conectado (2026-12-08): captura de leads «Web Lonchi» en el CRM (id `6b18281a967df9c3a`, formId `6b18281a967c70786`, equipo Ventas, origen Web Site, captcha). `lonchi.do` y `www.lonchi.do` agregados a la clave reCAPTCHA compartida del CRM. Falta la prueba real desde lonchi.do ya publicado (y borrar ese lead de prueba).
- [x] Analytics: propiedad GA4 `lonchi.do` (568293772, cuenta tsi-dominicana), flujo web «Lonchi web» (16506415919), ID `G-45M37XQCM8` en el `<head>` de `index.html`. `generate_lead` marcado como evento clave (2026-12-10).
- [x] Repositorio público `tsidominicana/lonchi-website` y Pages desde `main` (`/`), creado el 2026-12-08: https://tsidominicana.github.io/lonchi-website/ (provisional hasta el dominio).
- [x] DNS en Cloudflare (2026-12-08) (registros en «Solo DNS», nube gris, para que GitHub emita el certificado): `lonchi.do` A → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`; `www` CNAME → `tsidominicana.github.io`.
- [x] Solo después del DNS: archivo `CNAME` con `lonchi.do`, dominio en Pages y HTTPS forzado.
- [ ] `python tools/version-assets.py` antes de cada publicación (pone `?v=` a CSS, JS, fuente e imágenes).
- [x] Search Console: propiedad de dominio `sc-domain:lonchi.do` (cuenta de Google de Luis, la misma de tsi.com.do), verificada por TXT en Cloudflare el 2026-12-08. Vinculada con GA4 (flujo «Lonchi web») el 2026-12-10. **No borrar ese TXT.**
- [x] Al publicar (2026-12-08): `sitemap.xml` enviado en Search Console, indexación de la portada pedida y tarjeta revisada en el depurador de Facebook.
