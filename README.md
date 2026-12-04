# Mis mini apps

Panel para tener todas mis mini apps en un solo lugar, con las estadísticas de cada una. Cada app sigue en su propio repo y con su propio link.

- **Stock y ventas**: ventas de hoy y del mes, prendas vendidas, gráfico de 7 días, stock bajo y pedidos pendientes.
- **Comprobantes**: cuántos llegaron hoy, cuánto se cobró, cuántos hay para revisar y si la compu está conectada al WhatsApp.
- **Catálogo**: artículos publicados y sin stock.
- **Asesor financiero**: pendiente de conectar (Supabase).

Entrás con el mismo usuario de cada app. Los datos los lee tu navegador directo de Firebase con tu sesión: nadie más los ve y no se guarda nada en este repo. Para ver cómo queda sin entrar: agregá `?demo` al final del link.

| App | Repo | Dónde está publicada |
|---|---|---|
| Comprobantes | [naye143/comprobantes](https://github.com/naye143/comprobantes) | GitHub Pages + programa en la compu |
| Stock y ventas | [naye143/nayes-jeans](https://github.com/naye143/nayes-jeans) | GitHub Pages |
| Catálogo por mayor | [nayesjeans/nayesjeans.github.io](https://github.com/nayesjeans/nayesjeans.github.io) | GitHub Pages |
| Asesor financiero | naye143/asesor-financiero (privado) | Vercel |

## Sumar o cambiar una app

Editá [`apps.json`](apps.json) (se puede desde la web de GitHub, con el lápiz). Cada app tiene:

- `nombre`, `icono` (un emoji)
- `url`: el link de la app
- `repo`: `usuario/repo` en GitHub
- `datos`: de dónde salen las estadísticas (se configura en `panel.js`)

Guardás y en un minuto el panel se actualiza solo.

## Publicación

Se publica con GitHub Pages usando el workflow `.github/workflows/pages.yml` cada vez que hay un cambio en `main`.

> GitHub Pages en repos **privados** necesita GitHub Pro. Si el repo queda privado en el plan gratis, hay dos opciones: hacerlo público (no tiene claves ni datos, solo links) o importarlo en Vercel (Add New → Project → `naye143/mini-apps`, sin configurar nada).

## Claves

Este repo no tiene ni necesita claves. Las claves de cada app (Claude, Supabase, Resend, etc.) van **solo** como variables de entorno o secrets en el lugar donde corre cada una, nunca en el código.
