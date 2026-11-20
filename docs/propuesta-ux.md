# Propuesta de usabilidad — interfaz de Sigma&Delta Lab

**Rama:** `feature/ui-usabilidad` (desde `main` en `0d84634`) · **Fecha:** 2026-11-17 ·
**Base:** el trabajo de Yohualli en `feature/ui-guia` ([TODO](TODO.md))

La guía para principiantes ya existe y funciona: glosario en línea, "¿Qué pasó?", modo técnico,
ejemplos con contexto. Esta revisión no la reemplaza; corrige lo que en uso real estorbaba: muros de
texto antes de los controles, resultados lejos de su dibujo y detalles de diseño que confundían la
acción principal. Todo es presentación y texto; no se tocó el backend ni `api.js`, `useLlamada.js` o
`algoritmos.js`.

## Hallazgos de la revisión

Revisión con el sitio corriendo (backend + Vite) en Chromium a 1440 px y 390 px, tema claro y oscuro.

| # | Dónde | Problema | Principio |
|---|-------|----------|-----------|
| 1 | Portada | Párrafos sueltos con márgenes dobles; los 3 módulos eran una lista sin enlace. | Jerarquía visual; reconocer antes que recordar |
| 2 | Todos | "Cargar ejemplo" y otros botones secundarios se estiraban a todo el ancho del panel y parecían la acción principal. | Jerarquía de acciones |
| 3 | Logística | Tres párrafos de teoría antes de los controles, iguales para cualquier algoritmo. | Divulgación progresiva |
| 4 | Logística | Tabla comparativa con encabezados partidos ("Cos/to", "Tiemp/o") y "Ver en el grafo" sin efecto visible: el grafo cambiaba fuera de pantalla. | Visibilidad del estado (Nielsen #1) |
| 5 | Logística | "¿Qué pasó?" de la comparación repetía la tabla en 6 párrafos. Con el mapa de Puebla los dos viajeros siempre fallan y nada decía qué hacer. | Ayudar a recuperarse de errores (Nielsen #9) |
| 6 | Lenguajes | El autómata se dibujaba dos veces, cada uno con ~700 px de alto casi vacío. | Minimalismo (Nielsen #8) |
| 7 | Lenguajes | El recorrido paso a paso estaba lejos de la tabla de resultados y solo se cambiaba con un `<select>`. Si se editaba el autómata después de evaluar, los resultados viejos seguían ahí sin aviso. | Visibilidad del estado |
| 8 | Lenguajes | El texto de Kleene se mostraba siempre; el campo se llamaba solo "k". | Lenguaje del usuario (Nielsen #2) |
| 9 | Desempeño | "¿Qué pasó?" era una sola oración con los 15 resultados. Nombres largos del backend cortados en las barras ("Agente viajero exacto (backtracking…"). | Legibilidad |
| 10 | Desempeño | La comparativa con 15 nodos tarda segundos y solo había texto de progreso. | Visibilidad del estado |
| 11 | Celular | Tablas con una palabra por renglón; pestañas cortadas; página desbordada a 390 px tras evaluar un autómata. | Responsivo |
| 12 | Pie | Guion colgando al final ("… Reyes —") con el modo técnico apagado. | Pulido |

## Qué cambió

**Navegación**
- Portada con encabezado de marca (Σδ) y una tarjeta por módulo: qué hace, un ejemplo concreto para
  probar y botón completo para abrirlo.
- Al final de cada módulo, botones "Módulo anterior" / "Siguiente módulo": en celular las pestañas
  quedan muy arriba después de un resultado largo.
- La pestaña activa se guarda en la URL (`#lenguajes`, `#logistica`, `#performance`): recargar o
  compartir el enlace abre el mismo módulo.
- En pantallas de 640 px o menos, las pestañas usan nombres cortos (Inicio, Lenguajes, Rutas,
  Desempeño); a 440 px o menos se ocultan sus números para que quepan las cuatro.

**Lenguajes**
- Ayuda contextual: el texto de Kleene o de complemento aparece solo con esa operación; `k` y Σ se
  etiquetan en palabras ("Repeticiones máximas k", "Largo máximo k", "Alfabeto Σ: letras permitidas").
- Un solo dibujo del autómata a la vez, con alto ajustado a su contenido.
- Cada fila de resultados tiene **Paso a paso**: abre su recorrido y lleva la vista hasta él. La
  fila elegida se resalta.
- El recorrido tiene Al inicio / Anterior / Siguiente / Al final y una barra de avance.
- Si cambias el autómata o las palabras después de evaluar, aparece un aviso y los resultados se
  atenúan hasta que vuelvas a evaluar.

**Logística**
- Cada algoritmo trae una línea que dice qué hace, debajo de su nombre.
- La teoría (GPS, viajero) aparece solo para el algoritmo elegido.
- "Límite de nodos" pasa al modo técnico, con una explicación.
- Antes del primer cálculo, el panel de resultado dice qué hacer.
- La comparación se resume en 2–3 frases: ruta más barata y quién la encontró, cuánto pagó de más
  cada uno de los demás, y qué pasó con los viajeros. Si ninguno encontró recorrido en el mapa de
  ejemplo, sugiere crear un mapa de prueba (allí las conexiones van en ambos sentidos).
- "Ver en el grafo" desplaza la vista hasta el grafo, resalta la fila y cambia a "✓ En el grafo".

**Desempeño**
- "¿Qué son P, NP y NP-difícil?" y "¿Qué es la escala logarítmica?" se vuelven desplegables.
- Barra de progreso real durante la comparativa (n de m cálculos).
- Resumen por tamaño: el más rápido, el más lento y cuántas opciones revisó el viajero exacto.
- Nombres cortos en las gráficas.

**Diseño general**
- Mismos colores (rojo Ibero) y tipografía del sistema; radio de 14 px y sombra sutil en paneles
  (sin sombra en modo oscuro).
- Botones sueltos con su ancho natural; tablas anchas con desplazamiento propio y encabezados en una
  línea; transiciones de 150 ms (desactivadas con `prefers-reduced-motion`).
- Sin fuentes ni librerías externas, por si la expo no tiene internet.

## Verificación

- `npm run lint` y `npm run build` sin errores.
- Chromium sin interfaz a 1440, 390 y 360 px, claro y oscuro: sin desbordamiento horizontal de la
  página; pestañas completas a 390 y 360 px.
- Comprobado en el navegador: abrir el módulo desde la tarjeta, el hash al recargar, Paso a paso
  desde la tabla, el aviso al editar después de evaluar, Ver en el grafo, el campo de límite solo
  en modo técnico, y la comparativa con 5, 10 y 15 nodos.

## Pendiente

- Prueba con 3–5 usuarios ([TODO](TODO.md#p2--probar-con-usuarios-reales)): sigue siendo lo que
  más valdría antes de la expo. Estas decisiones son de revisión experta, no de usuarios reales.
- Los motivos de rechazo que redacta el backend no llevan acentos ("termino", "SI"); se corrigen
  en el backend.
- En Complejidad, "Peor caso" y "Mejor caso" siguen siendo dos botones primarios.
- El favicon con Σδ sigue pendiente.
