/* Catálogo de la demo. Marca, prendas, precios y stock son de ejemplo.
   Para sumar una prenda: agregá una entrada acá y su foto en images/productos/<id>.webp
   - colores: los colores en que viene. El primero es el que se muestra en la foto.
   - talles: stock de cada talle (sumando todos los colores).
   - medidas: lo que mide la prenda en talle S; "paso" es cuánto crece cada talle. */
window.TIENDA = {
  marca: 'Batista',
  whatsapp: '5493410000000', // número ficticio: los botones muestran el aviso de demo
  envioGratisDesde: 120000,
  cuotasSinInteres: 6,
  descuentoTransferencia: 0.1,

  // Tabla de talles de Batista: busto y cadera del cuerpo, en cm
  tablaTalles: [
    { talle: 'S', busto: [84, 90], cadera: [92, 98] },
    { talle: 'M', busto: [90, 96], cadera: [98, 104] },
    { talle: 'L', busto: [96, 102], cadera: [104, 110] },
    { talle: 'XL', busto: [102, 108], cadera: [110, 116] },
    { talle: 'XXL', busto: [108, 114], cadera: [116, 122] },
  ],

  // "Comprá el look entero": estas tres juntas tienen 10% menos
  look: { ids: ['camisa-delta', 'pantalon-isla', 'chaleco-totora'], descuento: 0.1 },

  categorias: [
    { id: 'vestidos', nombre: 'Vestidos', bajada: '4 modelos', tono: '#ddd8e6' },
    { id: 'camisas', nombre: 'Camisas y blusas', bajada: '3 modelos', tono: '#e6dfc6' },
    { id: 'pantalones', nombre: 'Pantalones', bajada: '2 modelos', tono: '#dde2d6' },
    { id: 'abrigos', nombre: 'Abrigos', bajada: '3 modelos', tono: '#e6dcd8' },
  ],

  productos: [
    {
      id: 'vestido-parana', nombre: 'Vestido Paraná', categoria: 'vestidos',
      precio: 79900, badge: 'Nuevo', tela: 'Lino lavado',
      colores: [{ n: 'Arena', hex: '#d6c7a8' }, { n: 'Lila', hex: '#8e7fa8' }, { n: 'Oliva', hex: '#7c8060' }],
      talles: { S: 3, M: 5, L: 2, XL: 0, XXL: 1 },
      medidas: { campos: ['Busto', 'Cintura', 'Largo'], S: [92, 76, 112], paso: [6, 6, 2] },
      descripcion: 'Vestido largo con lazo en la cintura y bolsillos. El lino lavado ya viene suave y no se achica.',
      detalles: ['100% lino lavado', 'Lazo regulable: si dudás entre dos talles, pedí el más chico', 'Lavar a mano o en lavarropas en frío'],
    },
    {
      id: 'vestido-camalote', nombre: 'Vestido Camalote', categoria: 'vestidos',
      precio: 68900, tela: 'Batista de algodón',
      colores: [{ n: 'Blanco', hex: '#f4f3ee' }, { n: 'Rosa seco', hex: '#c9a99c' }],
      talles: { S: 4, M: 4, L: 3, XL: 2, XXL: 0 },
      medidas: { campos: ['Busto', 'Cintura', 'Largo'], S: [94, 90, 104], paso: [6, 6, 2] },
      descripcion: 'Vestido suelto de batista con bordado en el escote. Liviano, para el calor.',
      detalles: ['100% algodón', 'Bordado a mano en el escote', 'Forro de algodón en el cuerpo'],
    },
    {
      id: 'vestido-arroyo', nombre: 'Vestido Arroyo', categoria: 'vestidos',
      precio: 72900, precioAnterior: 84900, tela: 'Viscosa estampada',
      colores: [{ n: 'Flores lila', hex: '#a598be' }, { n: 'Flores verdes', hex: '#8f9a7a' }],
      talles: { S: 2, M: 3, L: 3, XL: 1, XXL: 1 },
      medidas: { campos: ['Busto', 'Cintura', 'Largo'], S: [90, 74, 118], paso: [6, 6, 2] },
      descripcion: 'Vestido cruzado con mangas tres cuartos. Cae bien y no se arruga en la valija.',
      detalles: ['100% viscosa', 'Escote cruzado con broche interno', 'Lavar en frío'],
    },
    {
      id: 'solero-rio', nombre: 'Solero Río', categoria: 'vestidos',
      precio: 54900, badge: 'Nuevo', tela: 'Lino y algodón',
      colores: [{ n: 'Índigo', hex: '#4b5378' }, { n: 'Arena', hex: '#d6c7a8' }],
      talles: { S: 5, M: 6, L: 4, XL: 3, XXL: 2 },
      medidas: { campos: ['Busto', 'Cintura', 'Largo'], S: [88, 84, 98], paso: [6, 6, 2] },
      descripcion: 'Solero de breteles anchos que se ajustan. Para usar solo o con remera abajo.',
      detalles: ['55% lino, 45% algodón', 'Breteles regulables', 'Bolsillos laterales'],
    },
    {
      id: 'camisa-delta', nombre: 'Camisa Delta', categoria: 'camisas',
      precio: 58900, badge: 'Nuevo', tela: 'Lino',
      colores: [{ n: 'Blanco', hex: '#f4f3ee' }, { n: 'Celeste', hex: '#a9b7c9' }, { n: 'Lila', hex: '#b5a8c9' }],
      talles: { S: 4, M: 6, L: 5, XL: 3, XXL: 2 },
      medidas: { campos: ['Busto', 'Hombros', 'Largo'], S: [104, 40, 70], paso: [6, 2, 1] },
      descripcion: 'Camisa amplia de lino, para usar abierta sobre una musculosa o cerrada con el pantalón.',
      detalles: ['100% lino', 'Corte holgado: si te gusta al cuerpo, pedí un talle menos', 'Botones de nácar'],
    },
    {
      id: 'blusa-camalote', nombre: 'Blusa Camalote', categoria: 'camisas',
      precio: 46900, tela: 'Batista de algodón',
      colores: [{ n: 'Blanco', hex: '#f4f3ee' }, { n: 'Manteca', hex: '#e5d9a8' }, { n: 'Rosa seco', hex: '#c9a99c' }],
      talles: { S: 3, M: 5, L: 4, XL: 2, XXL: 1 },
      medidas: { campos: ['Busto', 'Hombros', 'Largo'], S: [96, 38, 60], paso: [6, 2, 1] },
      descripcion: 'Blusa de batista con mangas abullonadas y el mismo bordado que el vestido Camalote.',
      detalles: ['100% algodón', 'Bordado a mano', 'Elástico en los puños'],
    },
    {
      id: 'remera-ceibo', nombre: 'Remera Ceibo', categoria: 'camisas',
      precio: 24900, precioAnterior: 29900, tela: 'Algodón peinado',
      colores: [{ n: 'Blanco', hex: '#f4f3ee' }, { n: 'Lila', hex: '#b5a8c9' }, { n: 'Negro', hex: '#2b2b2b' }],
      talles: { S: 8, M: 10, L: 8, XL: 5, XXL: 3 },
      medidas: { campos: ['Busto', 'Hombros', 'Largo'], S: [92, 38, 62], paso: [6, 2, 1] },
      descripcion: 'La remera básica que va con todo: cuello redondo, algodón grueso que no se transparenta.',
      detalles: ['100% algodón peinado de 24/1', 'No se deforma con el lavado', 'Llevando 3 te sale 15% menos (en la tienda real)'],
    },
    {
      id: 'pantalon-isla', nombre: 'Pantalón Ancho Isla', categoria: 'pantalones',
      precio: 64900, badge: 'Nuevo', tela: 'Gabardina de algodón',
      colores: [{ n: 'Índigo', hex: '#4b5378' }, { n: 'Arena', hex: '#d6c7a8' }, { n: 'Negro', hex: '#2b2b2b' }],
      talles: { S: 3, M: 4, L: 4, XL: 2, XXL: 2 },
      medidas: { campos: ['Cintura', 'Cadera', 'Largo'], S: [68, 100, 102], paso: [6, 6, 1] },
      descripcion: 'Pantalón de tiro alto y pierna ancha, con pinzas. Elástico atrás para que no apriete.',
      detalles: ['100% algodón', 'Elástico en la espalda de la cintura', 'Largo para usar con zapatillas o plataforma'],
    },
    {
      id: 'pantalon-lino', nombre: 'Pantalón Lino Recto', categoria: 'pantalones',
      precio: 59900, tela: 'Lino lavado',
      colores: [{ n: 'Arena', hex: '#d6c7a8' }, { n: 'Oliva', hex: '#7c8060' }],
      talles: { S: 2, M: 3, L: 0, XL: 2, XXL: 1 },
      medidas: { campos: ['Cintura', 'Cadera', 'Largo'], S: [66, 98, 100], paso: [6, 6, 1] },
      descripcion: 'Pantalón recto de lino con cintura elástica completa y cordón. Fresco y cómodo.',
      detalles: ['100% lino lavado', 'Cintura elástica con cordón', 'Bolsillos laterales profundos'],
    },
    {
      id: 'chaleco-totora', nombre: 'Chaleco tejido Totora', categoria: 'abrigos',
      precio: 49900, tela: 'Tejido de algodón',
      colores: [{ n: 'Crudo', hex: '#ebe5d6' }, { n: 'Lila', hex: '#a598be' }],
      talles: { S: 4, M: 4, L: 3, XL: 2, XXL: 2 },
      medidas: { campos: ['Busto', 'Hombros', 'Largo'], S: [96, 36, 56], paso: [6, 2, 1] },
      descripcion: 'Chaleco tejido a mano con punto calado. Va sobre camisas y vestidos en media estación.',
      detalles: ['100% algodón', 'Tejido a mano por tejedoras de Rosario', 'Lavar a mano y secar en horizontal'],
    },
    {
      id: 'saco-bruma', nombre: 'Saco Bruma', categoria: 'abrigos',
      precio: 98900, tela: 'Paño de lana',
      colores: [{ n: 'Gris', hex: '#9a9aa2' }, { n: 'Camel', hex: '#b89a74' }],
      talles: { S: 2, M: 3, L: 2, XL: 1, XXL: 0 },
      medidas: { campos: ['Busto', 'Hombros', 'Largo'], S: [100, 40, 88], paso: [6, 2, 1] },
      descripcion: 'Saco largo de paño, sin forro pesado. Abriga sin sumar volumen.',
      detalles: ['70% lana, 30% poliéster', 'Forro liviano de viscosa', 'Bolsillos con tapa'],
    },
    {
      id: 'cardigan-nube', nombre: 'Cárdigan Nube', categoria: 'abrigos',
      precio: 56900, precioAnterior: 66900, tela: 'Lana merino',
      colores: [{ n: 'Lila', hex: '#b5a8c9' }, { n: 'Crudo', hex: '#ebe5d6' }, { n: 'Gris', hex: '#9a9aa2' }],
      talles: { S: 3, M: 2, L: 2, XL: 1, XXL: 1 },
      medidas: { campos: ['Busto', 'Hombros', 'Largo'], S: [98, 38, 58], paso: [6, 2, 1] },
      descripcion: 'Cárdigan corto de merino, suave y que no pica. Con botones forrados.',
      detalles: ['100% lana merino', 'No pica', 'Lavar a mano en frío'],
    },
  ],
};
