# Demo · Tienda de ropa de mujer (Batista)

Demo de portfolio de Zapien: una tienda online de ropa de mujer para mostrar cómo queda una
tienda hecha por nosotros. Batista es una marca ficticia; prendas, precios, stock, envíos y
reseñas son de ejemplo. El carrito funciona, pero "Finalizar compra" y el asistente no envían
nada: muestran un aviso de demo.

## Stack

Sitio estático sin build: `index.html`, `producto.html`, `styles.css`, `main.js`, `data.js`.

```bash
npx serve .
```

## Marca

- **Colores** (claros, de bajo contraste): gris tiza `#eeecef` de fondo, lila profundo
  `#463a5c` para texto y botones, y amarillo manteca `#e5d9a8` para destacar.
- **Tipografías:** Syne en los títulos, Figtree en el texto.
- **Elemento propio:** el buscador de talle. Con el busto y la cadera recomienda qué talle
  pedir, y avisa cuando caen en talles distintos.

## Qué muestra

- **Inicio:** hero en collage, categorías, el buscador de talle, lo nuevo, "Comprá el look
  entero", la tienda con filtros por categoría, ofertas y orden, beneficios y reseñas.
- **Ficha** (`producto.html?id=vestido-parana`): colores, talles con stock (los agotados
  tachados), las medidas de la prenda en el talle elegido, "¿Qué talle soy?" con el buscador,
  cuotas, precio por transferencia, cálculo de envío por código postal y relacionados.
- **Carrito:** se guarda en el navegador con talle y color, respeta el stock por talle,
  descuenta 10% cuando están las tres prendas del look y muestra cuánto falta para el envío
  gratis.
- **Asistente 24 hs:** recomienda talle con la medida de busto, da las medidas de cada prenda
  y responde sobre colores, stock por talle, lavado del lino, el look, cambios, envíos y pagos.
  Las respuestas están armadas a mano; en una tienda real es IA.

Las prendas y la tabla de talles se cargan en `data.js`.

Los links del menú y de las categorías (`index.html?cat=…#tienda`) filtran la tienda sin recargar
la página y bajan directo a ella; desde la ficha, al llegar al inicio aparece directo en la tienda.

## Imágenes

Fotos generadas con Higgsfield (Marketing Studio). Si falta una, la tienda muestra un recuadro con el nombre. Van en:

- `images/productos/<id>.webp`, con el `id` de cada prenda de `data.js` (verticales 3:4, ~900×1200).
- `images/categorias/<id>.webp`, una por categoría (vestidos, camisas, pantalones, abrigos; 4:5).
- `images/banners/hero.webp` (3:4), `images/banners/hero-detalle.webp` (3:4) y `images/banners/look.webp` (4:5).
