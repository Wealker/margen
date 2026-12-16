<div align="center">

<img src="public/icon.svg" width="88" height="88" alt="Icono de Margen">

# Margen

**Controla tus faltas de asistencia en Formación Profesional y sabe en todo momento cuántas horas te quedan.**

[**Abrir la app →**](https://wealker.github.io/margen/)

</div>

<p align="center">
  <img src="capturas/portada.webp" alt="Margen en el iPhone: editor de asignatura, pantalla principal en modo claro y en modo oscuro">
</p>

## Qué hace

- **Una tarjeta por asignatura** con las horas de falta, el límite, las horas que aún puedes faltar y una barra con una píldora por hora.
- **Avisos antes de llegar al límite**: cada asignatura pasa por Holgado, Atención, Al límite y Perdida.
- **Apuntar faltas en un toque** con + y −, a mano o desde «Registrar falta», con fecha de hoy, de ayer o de otro día.
- **Resumen general**: porcentaje consumido, margen total y la asignatura más apurada.
- **Historial por fechas**, filtrable por asignatura, con deshacer en cada registro.
- **Calculadora del límite** a partir de las horas del módulo y el porcentaje permitido.
- **Modo claro y oscuro**, ordenación por riesgo, nombre o faltas, y copia de seguridad en JSON.
- **App instalable que funciona sin conexión.** Los datos se guardan solo en tu dispositivo.

Empieza vacía: cada persona añade sus propias asignaturas con su límite.

## Capturas

<table>
  <tr>
    <td align="center" width="25%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="capturas/movil-registro-oscuro.webp">
        <img src="capturas/movil-registro-claro.webp" alt="Registrar falta">
      </picture>
      <br><sub><b>Registrar falta</b></sub>
    </td>
    <td align="center" width="25%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="capturas/movil-historial-oscuro.webp">
        <img src="capturas/movil-historial-claro.webp" alt="Historial">
      </picture>
      <br><sub><b>Historial</b></sub>
    </td>
    <td align="center" width="25%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="capturas/movil-calculadora-oscuro.webp">
        <img src="capturas/movil-calculadora-claro.webp" alt="Calculadora">
      </picture>
      <br><sub><b>Calculadora</b></sub>
    </td>
    <td align="center" width="25%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="capturas/movil-bienvenida-oscuro.webp">
        <img src="capturas/movil-bienvenida-claro.webp" alt="Primera apertura">
      </picture>
      <br><sub><b>Primera apertura</b></sub>
    </td>
  </tr>
</table>

En el ordenador, la barra de pestañas se convierte en una barra lateral y las tarjetas se reparten en columnas:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="capturas/escritorio-inicio-oscuro.webp">
  <img src="capturas/escritorio-inicio-claro.webp" alt="Margen en el ordenador">
</picture>

<sub>Las capturas cambian entre modo claro y oscuro según el tema que uses en GitHub. Las imágenes del otro modo están en <a href="capturas/">capturas/</a>.</sub>

## Instalar

**iPhone:** abre [wealker.github.io/margen](https://wealker.github.io/margen/) en Safari, pulsa **Compartir → Añadir a pantalla de inicio** y deja activado «Abrir como app web».

**Android:** abre el enlace en Chrome y pulsa **Instalar aplicación** (o ⋮ → Añadir a pantalla de inicio).

Se abre a pantalla completa, funciona sin conexión y se actualiza sola al abrirla.

## Cálculo

- Límite = 10 % de las horas del módulo (puede tener decimales).
- Horas disponibles = `Math.max(0, Math.ceil(límite − faltas) − 1)`.
  Al alcanzar el límite se pierde la evaluación continua, por eso se descuenta una hora.
  Por ejemplo, con un límite de 26 h y 2 h de faltas quedan 23 h.
- En la barra de cada tarjeta, cada píldora es una hora. La última, rayada, es la que haría
  perder la evaluación, y las vacías antes de ella son exactamente las horas disponibles.

Estados: **Holgado** · **Atención** (≥ 50 % o ≤ 2 h de margen) · **Al límite** (0 h de margen o ≥ 85 %) · **Perdida**.

## Desarrollo

React + TypeScript, Vite, Tailwind CSS 4, Framer Motion y Lucide.

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173 (también accesible en tu red local)
npm run build      # compilación de producción en dist/
npm run preview    # sirve dist/ en http://localhost:4173
npm run icons      # regenera los iconos de la PWA (requiere Playwright)
```

Cada push a `main` compila y publica la app en GitHub Pages (`.github/workflows/deploy.yml`).
Para compilar con otra ruta base: `BASE_PATH=/otra-ruta/ npm run build` (por defecto, `/`).

```
src/
  lib/        tipos, cálculo, formato, iconos, colores y estado inicial (vacío)
  store/      estado global con useReducer, persistencia en localStorage, historial y deshacer
  components/ cristal, tarjetas, barra de pestañas, barra lateral, hojas, avisos…
  sheets/     editor de asignatura, registro rápido, ajustes
  views/      Asignaturas, Historial, Calculadora
```

Atajos en escritorio: `N` registrar falta · `1` `2` `3` cambiar de sección.
