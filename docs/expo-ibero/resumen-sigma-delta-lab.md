# Sigma&Delta Lab: plataforma web para experimentar con autómatas, búsqueda de rutas y complejidad algorítmica dirigida a estudiantes de nuevo ingreso

> Resumen del Proyecto Integrador de **Lenguajes de Computación** (Otoño 2026) en formato de Expo Ibero.
> Versión de entrega: [`resumen-sigma-delta-lab.pdf`](resumen-sigma-delta-lab.pdf) · editable: [`resumen-sigma-delta-lab.docx`](resumen-sigma-delta-lab.docx).
> Este Markdown es un espejo para leerlo en GitHub; si difiere del PDF, manda el PDF.

**Autores:** Rugerio Jiménez Angel, García Arellano Axel, Navarro Sánchez Diego, Luna Reyes Yohualli Ollin\* (quinto semestre en Ingeniería en Sistemas Computacionales)¹; Vázquez Mora Paulo Daniel (profesor responsable)¹. ¹Universidad Iberoamericana Puebla, San Andrés Cholula, Puebla, México.

**Palabras clave:** Autómatas finitos, Complejidad algorítmica, Explicabilidad

**Autor corresponsal:** Yohualli Ollin Luna Reyes, 189670@iberopuebla.mx

## Introducción

Los lenguajes formales, los autómatas finitos y las clases de complejidad son la base de herramientas que un ingeniero usa a diario, como los analizadores léxicos de un compilador, los validadores de formatos de entrada y el cálculo de rutas [1], [2]. Sin embargo, suelen enseñarse en notación matemática y resolverse a mano, lo que vuelve abstracto su aprendizaje para quien acaba de ingresar a Ingeniería en Sistemas Computacionales o para un estudiante de preparatoria interesado en el área: sin experimentar, es difícil intuir por qué un autómata rechaza una cadena o por qué un problema tarda millones de veces más que otro al crecer su entrada.

Por ello se propone Sigma&Delta Lab, un Sistema Integrador en forma de plataforma web, sin instalación, que reúne los temas del curso y acompaña cada resultado del proceso que lo produjo: el estudiante cambia una entrada y observa de inmediato su efecto. El objetivo general es que usuarios sin formación previa experimenten con lenguajes formales, autómatas, búsqueda de rutas y complejidad algorítmica. Los objetivos específicos son: (i) operar cadenas y lenguajes y evaluar AFD, AFND y AFND-ε mostrando el recorrido; (ii) resolver y dibujar rutas sobre grafos ponderados; (iii) medir empíricamente el costo de algoritmos de las clases P y NP; y (iv) explicar qué ocurrió en cada resultado y por qué.

## Metodología

El sistema se construyó en tres etapas. En la primera (Checkpoint 1), los endpoints desarrollados en las Actividades 3 a 13 se consolidaron en un solo servicio REST con FastAPI [3], organizado en cinco paquetes de Python: *lenguajes*, *automatas*, *busqueda* (Greedy y A\*), *pnp* (Dijkstra y agente viajero exacto y voraz) y *complejidad* (anotación Big-O/Big-Ω de un programa), unificando rutas y formatos de respuesta que diferían entre actividades. En la segunda (Checkpoint 2) se construyó la interfaz en React 19 con Vite [4], con una pestaña por módulo. La tercera, objeto de este reporte, comprende la validación y la documentación.

La arquitectura sigue tres capas (Figura 1): cómputo determinista, donde la misma entrada produce siempre el mismo resultado; interpretación, que traduce ese resultado a elementos legibles; e interfaz gráfica, con formularios, tablas, un grafo con la ruta resaltada y gráficas comparativas, diseñada con WCAG 2.2 nivel AA [5] y las heurísticas de Nielsen [6].

![Figura 1](fig1-arquitectura.png)
*Figura 1. Arquitectura de Sigma&Delta Lab. Los recuadros punteados agrupan el frontend y el backend; el bloque gris es la capa con LLM propuesta como trabajo futuro.*

En el módulo de logística, A\* expande el nodo con menor función de evaluación [7]:

$$f(n) = g(n) + h(n) \qquad (1)$$

donde *g(n)* es el costo acumulado desde el origen y *h(n)* la estimación heurística hasta el destino; Greedy expande solo por *h(n)*. Dijkstra resuelve el camino más corto en tiempo polinomial [8], mientras que el agente viajero exacto, fijado el nodo inicial, debe considerar

$$R(n) = (n - 1)! \qquad (2)$$

recorridos, por lo que es NP-difícil [2]. Cada algoritmo se ejecutó sobre grafos completos de 5, 10 y 15 nodos generados con semilla fija, midiendo el tiempo con perf_counter y, en una segunda ejecución, el pico de memoria con tracemalloc.

## Resultados y Discusión

Las operaciones con lenguajes y el evaluador de autómatas se contrastaron con los ejercicios resueltos en el curso, y Dijkstra y el agente viajero exacto coincidieron en todos los casos con dos implementaciones independientes (Floyd-Warshall y Held-Karp). La Tabla 1 resume la comparativa que la plataforma reproduce en su pestaña Big-O (Figura 4, anexo).

**Tabla 1.** Desempeño medido sobre grafos completos con semilla fija (nodos recorridos / tiempo en ms).

| Nodos | (n−1)! | Dijkstra (P) | Viajero exacto (NP) | Viajero voraz | Costo voraz / óptimo |
|---|---|---|---|---|---|
| 5 | 24 | 5 / 0.020 | 63 / 0.024 | 5 / 0.015 | 247 / 247 (0 %) |
| 10 | 362 880 | 8 / 0.013 | 74 224 / 9.93 | 10 / 0.015 | 282 / 217 (+30 %) |
| 15 | 8.7 × 10¹⁰ | 11 / 0.021 | 5 180 432 / 598 | 15 / 0.052 | 261 / 192 (+36 %) |

Al triplicar los nodos, Dijkstra pasó de 5 a 11 nodos recorridos sin cambio apreciable en el tiempo, mientras que el agente viajero exacto pasó de 63 a más de 5 millones de nodos y a casi 600 ms: el crecimiento factorial de (2), atenuado por la poda pero no eliminado. La heurística voraz responde en microsegundos, pero con recorridos 30 % y 36 % más caros que el óptimo. Ver esa diferencia con la misma entrada comunica la distinción entre P y NP más directamente que su definición formal. Esta evaluación es técnica; aún no se hace un estudio con usuarios de la población objetivo.

La explicabilidad actual es determinista: por cada cadena, el evaluador de autómatas devuelve el veredicto, el recorrido de estados y el motivo (p. ej. «No existe la transición δ(q1, b)»); cada algoritmo de grafos reporta su clase y complejidad, y cada panel indica su actividad y endpoint de origen y muestra el JSON del API. Es exacta y reproducible, pero fija: no se adapta al nivel del usuario ni responde preguntas de seguimiento, que es lo que aporta un LLM [9] a cambio de reproducibilidad y con riesgo de alucinación [10] (Tabla 2).

**Tabla 2.** Explicación determinista actual frente a una capa con LLM.

| Criterio | Determinista (actual) | Con LLM (propuesta) |
|---|---|---|
| Origen del texto | Reglas y plantillas del código | Generado a partir del resultado |
| Exactitud | Garantizada por el cálculo | Riesgo de alucinación [10] |
| Reproducibilidad | Total | Varía entre ejecuciones |
| Adaptación al usuario | Igual para todos | Ajusta nivel, ejemplos y seguimiento [9] |
| Costo por consulta | Nulo | Inferencia (modelo local o API) |

Por eso la integración propuesta no sustituye el cálculo: un endpoint /explicar recibiría el JSON determinista y el modelo solo redactaría la explicación anclada a esos datos, con el backend como fuente de verdad y un modelo local para evitar costos.

## Conclusiones

Sigma&Delta Lab cumple su propósito central: que un usuario sin formación previa experimente con los temas del curso y vea el proceso detrás de cada resultado, no solo la respuesta. La evidencia empírica, como la traza de un autómata o la explosión factorial del agente viajero frente a Dijkstra, vuelve tangible lo que la notación formal hace abstracto. Los retos fueron consolidar endpoints de actividades distintas bajo un contrato común y diseñar una interfaz accesible para un público no técnico. Límites declarados: el módulo de logística implementa Greedy, A\*, Dijkstra y el agente viajero en lugar de BFS, DFS y Hill-Climbing; el de desempeño compara algoritmos de grafos y no de ordenamiento; y la capa con LLM y la evaluación con estudiantes de nuevo ingreso y de preparatoria quedan como trabajo futuro.

## Declaración de uso de IA

Este trabajo se desarrolló con apoyo de Claude Code (Anthropic), un asistente de programación basado en un modelo de lenguaje, usado de forma dirigida y supervisada por el equipo. Cada tarea se le planteó a partir de los temas vistos en clase, de las actividades previas del curso y de las referencias citadas; el equipo revisó, probó y corrigió el código y el texto generados, validó los resultados contra los ejercicios resueltos en clase y asume la responsabilidad total de su contenido. En la última etapa también se usó para proponer y programar el rediseño visual de la interfaz en React con Vite, a partir de los principios de Interacción Persona-Máquina vistos en clase (contraste, jerarquía visual, lenguaje claro y las heurísticas de Nielsen [6]); el equipo lo revisó con el sistema en funcionamiento. La herramienta no sustituyó las decisiones ni la verificación del sistema.

## Referencias

1. J. E. Hopcroft, R. Motwani, and J. D. Ullman, *Introduction to Automata Theory, Languages, and Computation*, 3rd ed. Boston, MA, USA: Pearson/Addison-Wesley, 2007.
2. M. Sipser, *Introduction to the Theory of Computation*, 3rd ed. Boston, MA, USA: Cengage Learning, 2013.
3. S. Ramírez, “FastAPI documentation,” FastAPI. Accessed: Nov. 2, 2026. [Online]. Available: https://fastapi.tiangolo.com/
4. Meta Open Source, “React documentation,” React. Accessed: Nov. 2, 2026. [Online]. Available: https://react.dev/
5. World Wide Web Consortium (W3C), “Web Content Accessibility Guidelines (WCAG) 2.2,” W3C Recommendation, Oct. 5, 2023. [Online]. Available: https://www.w3.org/TR/WCAG22/
6. J. Nielsen, “10 usability heuristics for user interface design,” Nielsen Norman Group. Accessed: Nov. 2, 2026. [Online]. Available: https://www.nngroup.com/articles/ten-usability-heuristics/
7. S. Russell and P. Norvig, *Artificial Intelligence: A Modern Approach*, 4th ed. Hoboken, NJ, USA: Pearson, 2021.
8. T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.
9. E. Kasneci *et al.*, “ChatGPT for good? On opportunities and challenges of large language models for education,” *Learn. Individ. Differ.*, vol. 103, Art. no. 102274, Apr. 2023, doi: 10.1016/j.lindif.2023.102274.
10. Z. Ji *et al.*, “Survey of hallucination in natural language generation,” *ACM Comput. Surv.*, vol. 55, no. 12, Art. no. 248, pp. 1–38, Mar. 2023, doi: 10.1145/3571730.

## Anexo

![Figura 2](../capturas/1-lenguajes.png)
*Figura 2. Módulo Autómatas: evaluación de cadenas en un AFD y recorrido paso a paso del autómata.*

![Figura 3](../capturas/2-logistica.png)
*Figura 3. Módulo Path Finder: ruta encontrada por A* en el mapa de ejemplo, con el orden de visita y sus métricas.*

![Figura 4](../capturas/3-performance.png)
*Figura 4. Módulo Big-O: tiempo, nodos y memoria de los cinco algoritmos con 5, 10 y 15 nodos.*

