import type { Challenge, Hobby } from './daily';

export type RequestChallenge = (input: {
  day: string;
  interests: Hobby[];
  previousId?: string;
  recent: string[];
}) => Promise<Challenge>;

// Temporary responses for the frontend. Generation will live on the server.
const examples: Challenge[] = [
  {
    id: 'luz', hobby: 'Fotografía', title: 'Caza la luz dorada', minutes: 15, place: 'Al aire libre',
    description: 'Sal un rato y captura las sombras, reflejos o rincones que normalmente ignoras. Sin filtros. Sin prisa.',
    steps: ['Guarda el celular y camina cinco minutos.', 'Busca una luz, una sombra o un reflejo que te llame la atención.', 'Encuadra tu rincón favorito y toma una sola foto.'],
  },
  {
    id: 'trazo', hobby: 'Dibujo', title: 'Un solo trazo', minutes: 5, place: 'En casa',
    description: 'Convierte un objeto cotidiano en un dibujo sin levantar el lápiz del papel.',
    steps: ['Elige una taza, una planta o unas llaves.', 'Sigue el contorno con una línea continua. Deja los errores.', 'Firma tu dibujo y fotografíalo.'],
  },
  {
    id: 'plato', hobby: 'Cocina', title: 'Un plato de tres colores', minutes: 10, place: 'En casa',
    description: 'Juega con los colores de tu cocina y prepara una merienda que entre por los ojos.',
    steps: ['Elige tres ingredientes listos para comer de distintos colores.', 'Prueba dos formas de acomodarlos en el plato.', 'Fotografía la combinación que más te guste.'],
  },
  {
    id: 'pasos', hobby: 'Deporte', title: 'Cambia de ritmo', minutes: 10, place: 'Donde estés',
    description: 'Prueba dos ritmos de caminata. Puedes hacerlo en un pasillo o al aire libre.',
    steps: ['Empieza con pasos suaves.', 'Alterna un minuto ágil y otro tranquilo, a tu ritmo.', 'Al terminar, toma una foto de tus pies en la meta.'],
  },
  {
    id: 'pulso', hobby: 'Música', title: 'Percusión de mesa', minutes: 5, place: 'En casa',
    description: 'Dale ritmo a una canción que te sepas de memoria con lo que tengas a mano.',
    steps: ['Elige dos objetos que suenen distinto al tocarlos.', 'Tararea el coro y acompáñalo alternando sonidos.', 'Toma una foto de tus instrumentos improvisados.'],
  },
  {
    id: 'frase', hobby: 'Lectura', title: 'Una frase para guardar', minutes: 10, place: 'Donde estés',
    description: 'Vuelve a ese libro pendiente. Hoy basta con encontrar una frase que te acompañe.',
    steps: ['Elige un libro y abre una página.', 'Lee hasta encontrar una frase que te haga parar.', 'Cópiala en un papel y toma una foto de la nota.'],
  },
  {
    id: 'hoja', hobby: 'Jardinería', title: 'Un mapa en una hoja', minutes: 5, place: 'Donde estés',
    description: 'Observa una planta de cerca. Descubre los pequeños caminos de una de sus hojas.',
    steps: ['Acércate a una planta sin cortar sus hojas.', 'Sigue una nervadura desde el tallo hasta el borde.', 'Busca un ángulo que resalte la textura y toma una foto.'],
  },
  {
    id: 'papel', hobby: 'Manualidades', title: 'Montañas de papel', minutes: 15, place: 'En casa',
    description: 'Dale otra vida a un papel usado creando un paisaje en miniatura.',
    steps: ['Busca una hoja que ya no uses.', 'Dóblala en zigzag y cambia la altura de los pliegues.', 'Apoya tu paisaje junto a una ventana y fotografíalo.'],
  },
];

export const requestChallenge: RequestChallenge = async ({ interests, previousId, recent }) => {
  const candidates = examples.filter(c => interests.includes(c.hobby) && c.id !== previousId);
  const fresh = candidates.find(c => !recent.includes(c.id));
  return fresh ?? candidates.sort((a, b) => recent.indexOf(b.id) - recent.indexOf(a.id))[0];
};
