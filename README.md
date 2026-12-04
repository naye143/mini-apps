# Mis mini apps

Panel para tener todas mis mini apps en un solo lugar, con las estadísticas de cada una: **https://naye143.github.io/mini-apps/**

- **Dashboard**: ventas, comprobantes, para revisar y gasto en IA del período (hoy, 7 o 30 días).
- **Gasto en IA**: lo que se gasta en Claude por día en Comprobantes y en Facturas, contra el freno diario, y la proyección del mes.
- **Stock y ventas**: ventas por día, cómo te pagan, estado del stock, lo que hay que reponer y pedidos pendientes.
- **Comprobantes**: cuántos llegaron, cuánto se cobró, por cuenta, para revisar y si la compu está conectada.
- **Catálogo**: publicados, con y sin stock, ocultos.
- **Asesor financiero**: pendiente de conectar (Supabase).

Entrás con el mismo usuario de cada app (en **Conexiones**). Los datos los lee tu navegador directo de Firebase con tu sesión: nadie más los ve y no se guarda nada en este repo. Para verlo con números de ejemplo: agregá `?demo` al link.

El gasto en IA lo sube la compu de Comprobantes a Firebase (`datos/estado.ia`) desde la actualización que lo agrega.

| App | Repo | Dónde está publicada |
|---|---|---|
| Comprobantes | [naye143/comprobantes](https://github.com/naye143/comprobantes) | GitHub Pages + programa en la compu |
| Stock y ventas | [naye143/nayes-jeans](https://github.com/naye143/nayes-jeans) | GitHub Pages |
| Catálogo por mayor | [nayesjeans/nayesjeans.github.io](https://github.com/nayesjeans/nayesjeans.github.io) | GitHub Pages |
| Asesor financiero | naye143/asesor-financiero (privado) | Vercel |

## Cambiar links o sumar una app

Los links y las secciones están al principio de [`panel.js`](panel.js) (`LINKS` y `PAGINAS`). Guardás y en un minuto el panel se actualiza solo.

## Publicación

Se publica con GitHub Pages usando el workflow `.github/workflows/pages.yml` cada vez que hay un cambio en `main`.


## Claves

Este repo no tiene ni necesita claves. Las claves de cada app (Claude, Supabase, Resend, etc.) van **solo** como variables de entorno o secrets en el lugar donde corre cada una, nunca en el código.
