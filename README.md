# Mis mini apps

Panel para tener todas mis mini apps en un solo lugar. Cada app sigue en su propio repo y con su propio link; este panel solo las junta.

| App | Repo | Dónde está publicada |
|---|---|---|
| Comprobantes | [naye143/comprobantes](https://github.com/naye143/comprobantes) | GitHub Pages + programa en la compu |
| Stock y ventas | [naye143/nayes-jeans](https://github.com/naye143/nayes-jeans) | GitHub Pages |
| Catálogo por mayor | [nayesjeans/nayesjeans.github.io](https://github.com/nayesjeans/nayesjeans.github.io) | GitHub Pages |
| Asesor financiero | naye143/asesor-financiero (privado) | Vercel |

## Sumar o cambiar una app

Editá [`apps.json`](apps.json) (se puede desde la web de GitHub, con el lápiz). Cada app tiene:

- `nombre`, `descripcion`, `icono` (un emoji)
- `url`: el link de la app
- `repo`: `usuario/repo` en GitHub
- `publico`: `true` si el repo es público (así el panel muestra el último cambio)
- `hosting` y `notas` (opcional)

Guardás y en un minuto el panel se actualiza solo.

## Publicación

Se publica con GitHub Pages usando el workflow `.github/workflows/pages.yml` cada vez que hay un cambio en `main`.

> GitHub Pages en repos **privados** necesita GitHub Pro. Si el repo queda privado en el plan gratis, hay dos opciones: hacerlo público (no tiene claves ni datos, solo links) o importarlo en Vercel (Add New → Project → `naye143/mini-apps`, sin configurar nada).

## Claves

Este repo no tiene ni necesita claves. Las claves de cada app (Claude, Supabase, Resend, etc.) van **solo** como variables de entorno o secrets en el lugar donde corre cada una, nunca en el código.
