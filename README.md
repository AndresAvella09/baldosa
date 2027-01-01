# Baldosa

Álgebra que se aprende moviendo piezas. Cada fórmula sale de una figura que se puede cortar, girar, estirar o armar.

## Ejecutar

Necesitas Node 20.19 o posterior.

```bash
npm install
npm run dev        # desarrollo, en http://localhost:5173
```

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Revisa tipos y genera `dist/`, lista para cualquier servidor estático (con PWA sin conexión) |
| `npm run preview` | Sirve `dist/` en http://localhost:4173 |
| `npm run build:single` | Además crea `dist/baldosa.html`, un solo archivo que se abre con doble clic |
| `npm test` | Pruebas del motor, los generadores, el diagnóstico y las lecciones |

## Publicación

Cada cambio en `main` pasa las pruebas y se publica en <https://andresavella09.github.io/baldosa/> con GitHub Actions (`.github/workflows/pages.yml`). Requiere que en *Settings → Pages* la fuente sea **GitHub Actions**.

Para instalarla en celular o tablet, abre esa dirección y usa «Añadir a pantalla de inicio». Después funciona sin conexión.

## Ideas que sostienen el diseño

- **El color es matemática.** `a` es azul, `b` es amarillo y su producto `ab` es verde. Una pieza siempre mezcla los colores de sus lados. Lo negativo va rayado en coral. Los controles son tinta y vidrio, nunca de esos colores.
- **Dos capas.** La matemática vive sobre papel cuadriculado, con piezas sólidas. El vidrio translúcido se reserva para navegación, paneles, deslizadores y pistas.
- **Las figuras no mienten.** Se dibujan a escala. Si un trozo quedaría ilegible (el 1 de 20 + 1), la figura avisa «no está a escala».
- **Un solo mapa.** Factor común, cuadrado perfecto y diferencia de cuadrados son lugares especiales de `(x+p)(x+q)`.

## Estructura

```
src/
  core/        Sin interfaz y con pruebas: polinomios, lector de expresiones,
               factorización, diagnóstico de respuestas, azar con semilla, progreso
  figures/     Piezas reutilizables: modelo de área, baldosas, balanza, cortes, mapa p·q
  ui/          Vidrio, controles, matemática escrita, teclado, sonidos, mosaico
  screens/     Inicio, Aprende, Lección, Explora, Practica, Sesión, Ajustes
  areas/
    types.ts   El contrato de un área
    index.ts   El registro de áreas
    algebra/   lessons (contenido) · scenes (figuras de las lecciones)
               labs (laboratorios) · skills (generadores de ejercicios)
```

## Añadir un área

Un área es un objeto `Area` (`src/areas/types.ts`) con capítulos, laboratorios y habilidades.

1. Crea `src/areas/trigonometria/` siguiendo el modelo de `algebra/`.
2. En `src/areas/index.ts`, cambia su entrada `soon(…)` por el área nueva.

Las pantallas, el progreso, la práctica mixta y el mosaico la recogen solos.

**Una lección** es una lista de pasos. Cada paso tiene texto, una `Scene` que llama a `onDone()` cuando se logra la meta, o una pregunta con una explicación por opción. En los textos: `$x^2$` es matemática, `**así**` es énfasis y `{AB|verde}` es una palabra con el color de una pieza.

**Un ejercicio** sale de una función `(rng, nivel) => Exercise`. Devuelve la consigna, la respuesta como polinomio, las pistas (con figuras descritas como datos) y los errores típicos con su explicación. `tests/skills.test.ts` comprueba 300 ejercicios por habilidad y nivel.

## Progreso

Se guarda en `localStorage` con la clave `baldosa:v1`, solo en ese navegador. No hay cuentas ni servidor.
