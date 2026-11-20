# TODO — Interfaz de Sigma&Delta Lab como guía para principiantes

**Responsable:** Yohualli · **Revisión:** Angel · **Creado:** 2026-11-14

## Por qué existe esta lista

Sigma&Delta Lab es para **estudiantes de nuevo ingreso a Sistemas o de prepa** que nunca han visto
la materia ([resumen del proyecto](expo-ibero/resumen-sigma-delta-lab.md)). Hoy el cálculo funciona
bien, pero la interfaz está escrita para alguien que ya pasó Lenguajes de Computación:

- Los títulos y opciones están en notación: `L ∪ M`, `Σ≤ᵏ − L`, `xᴿ`, `xⁿ`, `f(n) = g(n) + h(n)`.
- Cada tarjeta (`componentes/Panel.jsx`) muestra "Actividad N" y el endpoint (`POST /afd/evaluar`), y
  `componentes/Respuesta.jsx` ofrece el JSON crudo. Eso le sirve al profe, no al estudiante.
- Nada explica **qué es** una cadena, un alfabeto, un estado o una heurística, ni **por qué** salió
  un resultado. El motivo de rechazo de un autómata existe (columna `motivo`), pero en jerga.
- Si el backend está apagado, el aviso dice `levanta el backend con uv run fastapi dev`.
- El encabezado dice "Plataforma de lenguajes, rutas y algoritmos" y la pestaña del navegador
  "Reto Integrador — Lenguajes de Computación": el producto se llama **Sigma&Delta Lab**.

**La meta:** que alguien sin conocimientos previos abra la página, entienda en un minuto qué puede
hacer, y que cada pantalla le vaya explicando con palabras normales qué es cada cosa, cómo se usa y
qué significa lo que acaba de ver.

---

## Antes de empezar

- [x] Correr el proyecto como dice el [README](../README.md#frontend-checkpoint-2): backend con
      `uv run fastapi dev` en la raíz y frontend con `npm install` + `npm run dev` en `frontend/`.
- [x] Trabajar en una rama propia desde `main` (p. ej. `feature/ui-guia`); nada directo a `main`.
- [x] **No tocar** el backend (`src/`, `main.py`) ni la lógica de `frontend/src/api.js`,
      `useLlamada.js` y `algoritmos.js`. Todo lo de esta lista es presentación y texto.
- [x] No desmontar las pestañas: `App.jsx` las oculta con `hidden` a propósito, para que el usuario
      no pierda lo que capturó al cambiar de pestaña.
- [x] Antes de entregar: `npm run lint` y `npm run build` sin errores.

Cada TODO dice **dónde** se toca y **cuándo está hecho**. Prioridades: **P0** es lo que convierte la
página en guía; **P1** pule el lenguaje y cada módulo; **P2** es accesibilidad y prueba con usuarios.

---

## P0 — La base de la guía

### 1. Separar los textos del código
- [x] Crear `frontend/src/contenido/` con un archivo por módulo (`lenguajes.js`, `logistica.js`,
      `desempeno.js`), uno para el glosario (`glosario.js`) y uno para la bienvenida.
- [x] Mover ahí los textos de introducción que hoy están dentro del JSX (`<p className="intro">` de
      cada apartado, los `<p className="ayuda">`).
- **Hecho cuando:** cambiar una explicación implica editar solo `contenido/`, nunca un componente.

### 2. Pantalla "Empieza aquí"
- [x] Primera pestaña (o portada antes de las pestañas) que responda en ~1 minuto de lectura:
      ¿qué es Sigma&Delta Lab?, ¿para quién es?, ¿qué voy a poder hacer en cada módulo?
- [x] Un camino sugerido: 1 → 2 → 3, con un botón "Empezar con el módulo 1".
- [x] Explicar el nombre en una línea: Σ (sigma) es el alfabeto y δ (delta) la función de
      transición de un autómata.
- **Hecho cuando:** alguien de prepa, sin ayuda, puede decir para qué sirve cada pestaña.

### 3. Glosario en línea — componente `Termino`
- [x] `frontend/src/componentes/Termino.jsx`: la palabra subrayada; al hacer clic (o Enter) abre una
      burbuja con la definición corta y un ejemplo. Esc la cierra y el foco regresa a la palabra.
- [x] Usar `<button>` + popover accesible (`aria-expanded`, `aria-controls`); nada que solo funcione
      con hover, porque en celular no existe.
- [x] Términos mínimos: cadena, alfabeto (Σ), cadena vacía (λ), lenguaje, concatenar, cerradura de
      Kleene, estado, estado inicial, estado final, transición, AFD, AFND, transición ε, grafo, nodo,
      arista, peso/costo, heurística, P, NP, NP-difícil, Big-O, Big-Ω.
- [x] Cada definición: una oración sin fórmulas + un ejemplo cotidiano (p. ej. *alfabeto: las
      "letras" permitidas; para un PIN son los dígitos 0 a 9*).
- **Hecho cuando:** ningún término técnico aparece en pantalla sin poder consultarlo ahí mismo.

### 4. "¿Qué pasó?" bajo cada resultado — componente `Explicacion`
- [x] `frontend/src/componentes/Explicacion.jsx`: recuadro debajo de cada resultado que lo cuenta en
      palabras, armado **solo con los datos que el API ya regresó** (no se inventa nada).
- [x] Ejemplos de lo que debe decir:
  - Autómatas: «"ba" se rechazó: empezó en q0, leyó b y se quedó en q0, leyó a y pasó a q1; se
    acabó la palabra en q1, que no es un estado final.»
  - Lenguajes: «La unión junta todas las palabras de L y de M sin repetir: quedaron 4.»
  - Rutas: «A\* encontró A → D → J con costo 42 revisando 6 lugares; Greedy revisó menos, pero su
    ruta cuesta más porque solo se fija en qué tan cerca parece estar la meta.»
  - Desempeño: «Con 15 lugares, el viajero exacto revisó más de 5 millones de opciones; Dijkstra,
    11. Por eso uno es P y el otro NP-difícil.»
- [x] Usar `aria-live="polite"` para que un lector de pantalla lo anuncie.
- **Hecho cuando:** los 5 tipos de resultado (cadenas, lenguajes, autómatas, rutas, comparativa)
  tienen su explicación.

### 5. Intro de cada módulo con el mismo formato
- [x] Arriba de cada pestaña, tres bloques cortos: **Qué vas a aprender**, **Para qué sirve en la
      vida real** (validar un correo o una matrícula, el GPS, repartir pedidos) y **Pruébalo así**
      (3–4 pasos numerados con los ejemplos ya cargados).
- **Hecho cuando:** los tres módulos usan el mismo formato y salen del archivo de `contenido/`.

### 6. Modo técnico (apagado por defecto)
- [x] Interruptor en el encabezado: "Modo técnico". Apagado oculta la etiqueta de actividad, los
      endpoints de `Panel` y el JSON de `Respuesta`; encendido los muestra como hoy.
- [x] Guardar la preferencia en `localStorage` (envuelto en `try/catch`).
- [x] Pasarlo con un Context de React (`ModoTecnicoContext`) en vez de props por todos lados.
- **Hecho cuando:** un estudiante nunca ve un endpoint ni un JSON a menos que lo pida, y el profe
  puede verlos con un clic.

---

## P1 — Lenguaje y textos

### 7. Títulos en palabras, notación como apoyo
- [x] Botones y títulos primero en palabras y la notación después, más chica:
      "Juntar (L ∪ M)", "Lo que tienen en común (L ∩ M)", "Quitar las de M (L − M)",
      "Pegar una tras otra (LM)", "Todas las que faltan (complemento)", "Repetir (L\*)",
      "Al revés (xᴿ)", "Repetir n veces (xⁿ)".
- [x] Campos con ejemplo visible y placeholder: "Palabra x (ej. abc)", "Lenguaje L — palabras
      separadas por comas (ej. a, ab, λ)".

### 8. Mensajes de error amables
- [x] Revisar los mensajes de `componentes/Estado.jsx` y los que arma cada apartado. Formato:
      qué pasó + cómo arreglarlo. Ej.: en lugar de "Las cadenas van en la URL: x (y y) no pueden ir
      vacías" → "Escribe al menos una letra en x para poder calcular."
- [x] El aviso de API caída (`EstadoApi` en `App.jsx`) para no técnicos: "No hay conexión con el
      servidor de cálculo. Si estás en la expo, avísale al equipo." (el comando puede quedar en modo
      técnico).

### 9. Ejemplos con contexto
- [x] Cambiar o agregar ejemplos precargados con historia: un autómata que valida una matrícula de
      6 dígitos, otro que detecta si un texto contiene "ab"; rutas entre puntos de Puebla en vez de
      A…J (solo cambian las etiquetas de los nodos que muestra la UI).
- [x] Botón "Cargar ejemplo" junto a cada formulario.

### 10. Nombre del producto
- [x] `<h1>` de `App.jsx` → "Sigma&Delta Lab" con subtítulo de una línea.
- [x] `<title>` de `frontend/index.html` → "Sigma&Delta Lab".
- [x] `name` de `frontend/package.json` → `sigma-delta-lab-frontend`.
- [ ] Favicon con Σδ (opcional; pendiente).

### 11. Tono (guía rápida para todos los textos)
- Hablarle de **tú**, frases cortas, una idea por oración.
- Ningún término técnico sin `Termino` o sin explicarlo en la misma frase.
- Primero el ejemplo, luego la regla.
- Nada de "trivial", "obviamente" ni "simplemente".

---

## P1 — Por módulo

### Módulo 1 — Lenguajes (`apartados/Lenguajes.jsx`)
- [x] **Recorrido paso a paso** del autómata: botones Anterior / Siguiente que avanzan letra por
      letra, resaltando la letra leída y el estado actual. Hoy el recorrido es solo texto en la tabla.
- [x] **Dibujo del autómata** (círculos = estados, flechas = transiciones, doble círculo = final),
      reutilizando la idea de `componentes/Grafo.jsx` (SVG, nodos en círculo).
- [x] Explicar λ (la palabra vacía) la primera vez que aparece y por qué Kleene se corta en `k`
      (si no, la lista sería infinita).
- [x] Explicar con un ejemplo la diferencia AFD / AFND: "en el AFND puede haber varios caminos a la
      vez; acepta si al menos uno llega a un estado final".

### Módulo 2 — Logística (`apartados/Logistica.jsx`)
- [x] Explicar g(n), h(n) y f(n) con la analogía del GPS: lo que ya recorriste, lo que crees que
      falta, y la suma.
- [x] Leyenda del grafo: qué significa cada color/grosor y el número de visita en los nodos.
- [x] Recomendar "Comparar los 5" como primera acción y explicar en una frase la tabla resultante.
- [x] Explicar en una línea qué es el agente viajero (visitar todos los lugares y regresar gastando
      lo menos posible).

### Módulo 3 — Desempeño (`apartados/Performance.jsx`)
- [x] Explicar la escala logarítmica junto al interruptor ("cada raya vale 10 veces más que la
      anterior; sin esto, las barras pequeñas no se verían").
- [x] P vs NP en una frase con analogía (revisar una respuesta es fácil; encontrarla puede ser
      muchísimo más difícil).
- [x] Aviso antes de correr con n = 15: "esto puede tardar unos segundos".
- [x] En "Complejidad de un programa", un `.py` de ejemplo descargable y explicación corta de
      peor caso (Big-O) vs mejor caso (Big-Ω).

---

## P2 — Accesibilidad y celular

- [x] Revisar contraste de los colores de texto y controles nuevos en modo claro y oscuro
      (comprobación numérica de las variables CSS; no equivale a certificar WCAG 2.2 AA).
- [x] Verificar navegación con teclado: glosario con Enter/Esc y retorno de foco,
      recorrido con Enter y pestañas con Home/End. Modo técnico usa un checkbox nativo.
- [x] Probar a 360 px de ancho: paneles y resultados sin desbordamiento de la página
      en modo claro y oscuro; tablas y SVG conservan desplazamiento interno.
- [x] Objetivos de clic ≥ 44 px en los controles nuevos.
- [x] Animaciones (paso a paso, transiciones) respetan `prefers-reduced-motion`.

## P2 — Probar con usuarios reales

- [ ] Prueba rápida con 3–5 personas de primer semestre o prepa: darles 3 tareas (evaluar una
      palabra en un autómata, encontrar una ruta, comparar tiempos) y pedirles que piensen en voz alta.
- [ ] Anotar dónde se atoraron y qué no entendieron en `docs/prueba-usuarios.md`.
- El resumen declara esta evaluación como trabajo futuro: hacerla, aunque sea pequeña, fortalece
  la presentación en la expo.

---

## Fuera de alcance (siguiente fase)

- Capa de explicación con LLM (endpoint `/explicar`, descrita en el resumen). Las explicaciones del
  punto 4 son deterministas a propósito: exactas y sin costo.
- Cualquier cambio al backend.

## Evidencia de implementación (2026-11-14)

- Rama de trabajo: `feature/ui-guia`.
- `npm run lint` y `npm run build` en `frontend/`: correctos.
- `git diff --check`: correcto.
- Frontend Vite y backend Uvicorn `main:app` ejecutados en localhost (5173 y 8000).
- Chromium con Playwright: 14 comprobaciones de integración correctas, sin errores JavaScript.
  Incluyen glosario con teclado y foco, pestañas sin pérdida de estado, inversión de cadenas,
  AFND con cerradura ε inicial y recorrido, AFD con avance mediante Enter, tabla JSON inválida,
  persistencia del modo técnico, comparación de cinco rutas, limpieza al cambiar origen,
  ruta A*, comparación de desempeño con cinco nodos, Home/End y ausencia de desbordamiento
  de página a 360 px en los tres módulos y ambos temas.
- Los textos de introducción y ayuda viven en `frontend/src/contenido/`.
- Las explicaciones usan la respuesta recibida; la operación y su resultado se conservan juntos.
- El recorrido de autómatas muestra los pasos registrados por la API, sin volver a simular la máquina.
- Puebla es un contexto ficticio: los identificadores y los cálculos del grafo original se conservan.
- La escala real es `log10(1 + valor)`, no una gráfica con marcas cada diez unidades.
- La clasificación P/NP no se infiere de los tiempos medidos; se distingue camino más corto de viajero.
- El favicon opcional, la evaluación con personas y cualquier verificación accesible aún no ejecutada permanecen pendientes. La implementación no equivale a una certificación WCAG.

- Contraste numérico: se corrigió el primario oscuro a `#ff6b81`; los textos de controles nuevos sobre sus fondos superan 4.5:1 en ambos temas.

## Rediseño «Pizarrón neón» (2026-11-20, rama `feature/ui-definitiva`)

La interfaz guía funcionaba, pero se veía plana: tarjetas blancas iguales, encabezado fijo que
ocupaba un cuarto de la pantalla, glosario al pie que empujaba la página y el aviso rojo de
"sin conexión" como lo más llamativo. Se rediseñó la presentación sin tocar la lógica
(`api.js`, `useLlamada.js`, `algoritmos.js` y el backend quedan igual).

- **Identidad:** un solo tema, pizarrón azul tinta con tres acentos de significado fijo:
  lima = acción principal, aceptado y ruta; magenta = rechazado, destino y error; cian = origen,
  información y foco de teclado. Fuentes empaquetadas con `@fontsource` (funcionan sin internet):
  Bricolage Grotesque (títulos), Atkinson Hyperlegible (texto) y JetBrains Mono (cadenas y código).
- **Portada:** titular «¿Listo para explorar los lenguajes de computación?» con Σ y δ dibujadas
  como trazo de neón (`componentes/Hero.jsx`), accesos a los módulos con una miniatura de lo que
  hay dentro (`componentes/Miniaturas.jsx`) y por qué el laboratorio se llama Sigma&Delta.
- **Navegación:** barra delgada con pestañas **Autómatas**, **Path Finder** y **Big-O** (mismo
  patrón WAI-ARIA, ahora también responde a `hashchange`). Estado del servidor como píldora con
  botón «Reintentar». Glosario en panel lateral `<dialog>` con buscador (`componentes/Glosario.jsx`);
  las palabras clave abren su definición en un globo que ya no empuja el contenido.
- **Módulos:** encabezado con título grande, «En la vida real» y tres pasos numerados; resultados
  con veredicto lima/magenta, ruta animada en el grafo y estado activo del autómata resaltado.
- **Favicon:** Σ lima y δ magenta en SVG en línea (cierra el pendiente de arriba).
- **Verificación:** `npm run lint` y `npm run build` correctos. Recorrido completo en Chromium contra
  el backend real (evaluación de AFD y paso a paso, operaciones con cadenas y lenguajes, A* y
  «Comparar los 5», comparativa 5/10/15 y peor caso Big-O), sin errores de consola; sin
  desbordamiento horizontal a 390 px. Capturas nuevas en `docs/capturas/`.
- Pendiente igual que antes: prueba con 3–5 personas de la población objetivo.
