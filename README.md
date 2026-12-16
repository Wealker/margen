# Margen

Control de faltas de asistencia para módulos de Formación Profesional.
React + TypeScript, Vite, Tailwind CSS 4, Framer Motion y Lucide. PWA instalable y sin conexión.

## Uso

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173 (también accesible en tu red local)
npm run build      # compilación de producción en dist/
npm run preview    # sirve dist/ en http://localhost:4173
npm run icons      # regenera los iconos de la PWA (requiere Playwright)
```

## Publicación

Cada push a `main` compila y publica la app en GitHub Pages
(`.github/workflows/deploy.yml`): https://wealker.github.io/margen/

Para compilar con otra ruta base: `BASE_PATH=/otra-ruta/ npm run build` (por defecto, `/`).

## Instalar en el iPhone

Abre la URL publicada en Safari y pulsa **Compartir → Añadir a pantalla de inicio**.
La app se abre a pantalla completa y funciona sin conexión.

## Cálculo

- Límite = 10 % de las horas del módulo (puede tener decimales).
- Horas disponibles = `Math.max(0, Math.ceil(límite − faltas) − 1)`.
  Al alcanzar el límite se pierde la evaluación continua, por eso se descuenta una hora.
- En la barra de cada tarjeta, cada píldora es una hora; la última (rayada) es la que haría
  perder la evaluación, y las vacías antes de ella son exactamente las horas disponibles.

Estados: **Holgado** · **Atención** (≥ 50 % o ≤ 2 h de margen) · **Al límite** (0 h de margen o ≥ 85 %) · **Perdida**.

## Estructura

```
src/
  lib/        tipos, cálculo, formato, iconos, colores y estado inicial (vacío)
  store/      estado global con useReducer, persistencia en localStorage, historial y deshacer
  components/ cristal, tarjetas, barra de pestañas, barra lateral, hojas, avisos…
  sheets/     editor de asignatura, registro rápido, ajustes
  views/      Asignaturas, Historial, Calculadora
```

Atajos en escritorio: `N` registrar falta · `1` `2` `3` cambiar de sección.
