// Textos de la portada y de la barra superior. Tono: directo, para alguien de prepa o de
// nuevo ingreso; cada botón dice lo que pasa al pulsarlo.
export const portada = {
  titulo: '¿Listo para explorar los lenguajes de computación?',
  lema: 'Juega con palabras, rutas y algoritmos, y mira cómo decide una computadora por dentro. Sin instalar nada y sin saber programar.',
  empezar: 'Empezar con Autómatas',
  glosario: 'Ver el glosario',
}

export const bienvenida = {
  titulo: 'Elige por dónde empezar',
  // una tarjeta por módulo; "prueba" es lo primero que conviene intentar dentro
  modulos: [
    { id: 'lenguajes', clase: 'automatas', texto: 'Arma palabras y pon a prueba máquinas que deciden si una palabra cumple una regla.', prueba: '¿201720 es una matrícula válida?' },
    { id: 'logistica', clase: 'rutas', texto: 'Busca el camino más barato entre lugares de Puebla y compara siete formas de encontrarlo.', prueba: 'De la Ibero a la Catedral' },
    { id: 'performance', clase: 'bigo', texto: 'Mide cuánto se tarda cada algoritmo cuando el problema crece y descubre por qué algunos explotan.', prueba: '5 lugares contra 15' },
    { id: 'dinamica', clase: 'dinamica', texto: 'Corta una varilla para ganar lo más posible y compara dos algoritmos que usan el azar: uno puede fallar y el otro puede tardar.', prueba: 'Una varilla de 15 pulgadas' },
  ],
  abrir: 'Entrar',
  nombreTitulo: '¿Por qué Sigma&Delta?',
  sigma: { titulo: 'Sigma: el alfabeto', texto: 'Los símbolos que una máquina puede leer. Para un PIN, los dígitos del 0 al 9.' },
  delta: { titulo: 'Delta: la regla de cambio', texto: 'Le dice a la máquina a qué estado pasar después de leer cada símbolo.' },
}

export const interfaz = {
  conectando: 'Conectando…',
  conectado: 'En línea',
  despertando: 'Despertando el servidor (hasta 1 min)…',
  desconectado: 'Sin servidor',
  reintentar: 'Reintentar',
  glosario: 'Glosario',
  tecnico: 'Modo técnico',
  inicio: 'Inicio',
  siguiente: 'Siguiente',
  error: 'No se pudo completar el cálculo. Revisa los campos y vuelve a intentarlo.',
  red: 'No hay conexión con el servidor de cálculo. Pulsa «Reintentar» arriba a la derecha; si estás en la expo, avísale al equipo.',
}
