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

- [ ] Correr el proyecto como dice el [README](../README.md#frontend-checkpoint-2): backend con
      `uv run fastapi dev` en la raíz y frontend con `npm install` + `npm run dev` en `frontend/`.
- [ ] Trabajar en una rama propia desde `main` (p. ej. `feature/ui-guia`); nada directo a `main`.
- [ ] **No tocar** el backend (`src/`, `main.py`) ni la lógica de `frontend/src/api.js`,
      `useLlamada.js` y `algoritmos.js`. Todo lo de esta lista es presentación y texto.
- [ ] No desmontar las pestañas: `App.jsx` las oculta con `hidden` a propósito, para que el usuario
      no pierda lo que capturó al cambiar de pestaña.
- [ ] Antes de entregar: `npm run lint` y `npm run build` sin errores.

Cada TODO dice **dónde** se toca y **cuándo está hecho**. Prioridades: **P0** es lo que convierte la
página en guía; **P1** pule el lenguaje y cada módulo; **P2** es accesibilidad y prueba con usuarios.

---

## P0 — La base de la guía

### 1. Separar los textos del código
- [ ] Crear `frontend/src/contenido/` con un archivo por módulo (`lenguajes.js`, `logistica.js`,
      `desempeno.js`), uno para el glosario (`glosario.js`) y uno para la bienvenida.
- [ ] Mover ahí los textos de introducción que hoy están dentro del JSX (`<p className="intro">` de
      cada apartado, los `<p className="ayuda">`).
- **Hecho cuando:** cambiar una explicación implica editar solo `contenido/`, nunca un componente.

### 2. Pantalla "Empieza aquí"
- [ ] Primera pestaña (o portada antes de las pestañas) que responda en ~1 minuto de lectura:
      ¿qué es Sigma&Delta Lab?, ¿para quién es?, ¿qué voy a poder hacer en cada módulo?
- [ ] Un camino sugerido: 1 → 2 → 3, con un botón "Empezar con el módulo 1".
- [ ] Explicar el nombre en una línea: Σ (sigma) es el alfabeto y δ (delta) la función de
      transición de un autómata.
- **Hecho cuando:** alguien de prepa, sin ayuda, puede decir para qué sirve cada pestaña.

### 3. Glosario en línea — componente `Termino`
- [ ] `frontend/src/componentes/Termino.jsx`: la palabra subrayada; al hacer clic (o Enter) abre una
      burbuja con la definición corta y un ejemplo. Esc la cierra y el foco regresa a la palabra.
- [ ] Usar `<button>` + popover accesible (`aria-expanded`, `aria-controls`); nada que solo funcione
      con hover, porque en celular no existe.
- [ ] Términos mínimos: cadena, alfabeto (Σ), cadena vacía (λ), lenguaje, concatenar, cerradura de
      Kleene, estado, estado inicial, estado final, transición, AFD, AFND, transición ε, grafo, nodo,
      arista, peso/costo, heurística, P, NP, NP-difícil, Big-O, Big-Ω.
- [ ] Cada definición: una oración sin fórmulas + un ejemplo cotidiano (p. ej. *alfabeto: las
      "letras" permitidas; para un PIN son los dígitos 0 a 9*).
- **Hecho cuando:** ningún término técnico aparece en pantalla sin poder consultarlo ahí mismo.

### 4. "¿Qué pasó?" bajo cada resultado — componente `Explicacion`
- [ ] `frontend/src/componentes/Explicacion.jsx`: recuadro debajo de cada resultado que lo cuenta en
      palabras, armado **solo con los datos que el API ya regresó** (no se inventa nada).
- [ ] Ejemplos de lo que debe decir:
  - Autómatas: «"ba" se rechazó: empezó en q0, leyó b y se quedó en q0, leyó a y pasó a q1; se
    acabó la palabra en q1, que no es un estado final.»
  - Lenguajes: «La unión junta todas las palabras de L y de M sin repetir: quedaron 4.»
  - Rutas: «A\* encontró A → D → J con costo 42 revisando 6 lugares; Greedy revisó menos, pero su
    ruta cuesta más porque solo se fija en qué tan cerca parece estar la meta.»
  - Desempeño: «Con 15 lugares, el viajero exacto revisó más de 5 millones de opciones; Dijkstra,
    11. Por eso uno es P y el otro NP-difícil.»
- [ ] Usar `aria-live="polite"` para que un lector de pantalla lo anuncie.
- **Hecho cuando:** los 5 tipos de resultado (cadenas, lenguajes, autómatas, rutas, comparativa)
  tienen su explicación.

### 5. Intro de cada módulo con el mismo formato
- [ ] Arriba de cada pestaña, tres bloques cortos: **Qué vas a aprender**, **Para qué sirve en la
      vida real** (validar un correo o una matrícula, el GPS, repartir pedidos) y **Pruébalo así**
      (3–4 pasos numerados con los ejemplos ya cargados).
- **Hecho cuando:** los tres módulos usan el mismo formato y salen del archivo de `contenido/`.

### 6. Modo técnico (apagado por defecto)
- [ ] Interruptor en el encabezado: "Modo técnico". Apagado oculta la etiqueta de actividad, los
      endpoints de `Panel` y el JSON de `Respuesta`; encendido los muestra como hoy.
- [ ] Guardar la preferencia en `localStorage` (envuelto en `try/catch`).
- [ ] Pasarlo con un Context de React (`ModoTecnicoContext`) en vez de props por todos lados.
- **Hecho cuando:** un estudiante nunca ve un endpoint ni un JSON a menos que lo pida, y el profe
  puede verlos con un clic.

---

## P1 — Lenguaje y textos

### 7. Títulos en palabras, notación como apoyo
- [ ] Botones y títulos primero en palabras y la notación después, más chica:
      "Juntar (L ∪ M)", "Lo que tienen en común (L ∩ M)", "Quitar las de M (L − M)",
      "Pegar una tras otra (LM)", "Todas las que faltan (complemento)", "Repetir (L\*)",
      "Al revés (xᴿ)", "Repetir n veces (xⁿ)".
- [ ] Campos con ejemplo visible y placeholder: "Palabra x (ej. abc)", "Lenguaje L — palabras
      separadas por comas (ej. a, ab, λ)".

### 8. Mensajes de error amables
- [ ] Revisar los mensajes de `componentes/Estado.jsx` y los que arma cada apartado. Formato:
      qué pasó + cómo arreglarlo. Ej.: en lugar de "Las cadenas van en la URL: x (y y) no pueden ir
      vacías" → "Escribe al menos una letra en x para poder calcular."
- [ ] El aviso de API caída (`EstadoApi` en `App.jsx`) para no técnicos: "No hay conexión con el
      servidor de cálculo. Si estás en la expo, avísale al equipo." (el comando puede quedar en modo
      técnico).

### 9. Ejemplos con contexto
- [ ] Cambiar o agregar ejemplos precargados con historia: un autómata que valida una matrícula de
      6 dígitos, otro que detecta si un texto contiene "ab"; rutas entre puntos de Puebla en vez de
      A…J (solo cambian las etiquetas de los nodos que muestra la UI).
- [ ] Botón "Cargar ejemplo" junto a cada formulario.

### 10. Nombre del producto
- [ ] `<h1>` de `App.jsx` → "Sigma&Delta Lab" con subtítulo de una línea.
- [ ] `<title>` de `frontend/index.html` → "Sigma&Delta Lab".
- [ ] `name` de `frontend/package.json` → `sigma-delta-lab-frontend`.
- [ ] Favicon con Σδ (opcional).

### 11. Tono (guía rápida para todos los textos)
- Hablarle de **tú**, frases cortas, una idea por oración.
- Ningún término técnico sin `Termino` o sin explicarlo en la misma frase.
- Primero el ejemplo, luego la regla.
- Nada de "trivial", "obviamente" ni "simplemente".

---

## P1 — Por módulo

### Módulo 1 — Lenguajes (`apartados/Lenguajes.jsx`)
- [ ] **Recorrido paso a paso** del autómata: botones Anterior / Siguiente que avanzan letra por
      letra, resaltando la letra leída y el estado actual. Hoy el recorrido es solo texto en la tabla.
- [ ] **Dibujo del autómata** (círculos = estados, flechas = transiciones, doble círculo = final),
      reutilizando la idea de `componentes/Grafo.jsx` (SVG, nodos en círculo).
- [ ] Explicar λ (la palabra vacía) la primera vez que aparece y por qué Kleene se corta en `k`
      (si no, la lista sería infinita).
- [ ] Explicar con un ejemplo la diferencia AFD / AFND: "en el AFND puede haber varios caminos a la
      vez; acepta si al menos uno llega a un estado final".

### Módulo 2 — Logística (`apartados/Logistica.jsx`)
- [ ] Explicar g(n), h(n) y f(n) con la analogía del GPS: lo que ya recorriste, lo que crees que
      falta, y la suma.
- [ ] Leyenda del grafo: qué significa cada color/grosor y el número de visita en los nodos.
- [ ] Recomendar "Comparar los 5" como primera acción y explicar en una frase la tabla resultante.
- [ ] Explicar en una línea qué es el agente viajero (visitar todos los lugares y regresar gastando
      lo menos posible).

### Módulo 3 — Desempeño (`apartados/Performance.jsx`)
- [ ] Explicar la escala logarítmica junto al interruptor ("cada raya vale 10 veces más que la
      anterior; sin esto, las barras pequeñas no se verían").
- [ ] P vs NP en una frase con analogía (revisar una respuesta es fácil; encontrarla puede ser
      muchísimo más difícil).
- [ ] Aviso antes de correr con n = 15: "esto puede tardar unos segundos".
- [ ] En "Complejidad de un programa", un `.py` de ejemplo descargable y explicación corta de
      peor caso (Big-O) vs mejor caso (Big-Ω).

---

## P2 — Accesibilidad y celular

- [ ] Mantener WCAG 2.2 AA (ya está en `App.css`): revisar contraste de todo color nuevo en modo
      claro y oscuro.
- [ ] Todo lo nuevo funciona solo con teclado (glosario, paso a paso, modo técnico).
- [ ] Probar a 360 px de ancho: hoy solo hay un `@media (max-width: 900px)`; revisar tablas y el SVG.
- [ ] Objetivos de clic ≥ 44 px en los controles nuevos.
- [ ] Animaciones (paso a paso, transiciones) respetan `prefers-reduced-motion`.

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
