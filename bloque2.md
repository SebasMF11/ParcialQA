**Sebastian Montoya Foronda**  
**Sara Monsalve Lopera**

# Bloque 1 - Tipos de pruebas

## Pregunta 1

Pruebas a ejecutar antes de salir a producción:

1. **Pruebas unitarias:**  
   Probaría la función que calcula el total con un carrito vacío, varias unidades y descuentos. Se pueden hacer de primero porque son rápidas y permiten ubicar errores directamente en la fórmula.
2. **Pruebas de API:**  
   Consultaría la API del carrito con datos conocidos y verificaría el código HTTP y el total devuelto. Así comprobaría que el backend entrega el valor correcto antes de pasar a la interfaz.
3. **Pruebas de Integración:**  
   Verificar que el carrito recibe los precios y que los envíe a la pasarela de pagos correctamente.
4. **Pruebas Funcionales:**  
   Desde la tienda, se pueden cambiar cantidades, eliminar productos y aplicar o quitar cupones. Se debe comparar el total con el valor esperado después de cada acción para comprobar que el carrito respeta las reglas del negocio.
5. **Pruebas E2E:**  
   Hacer una compra en el ambiente de pruebas, desde agregar el producto hasta recibir la confirmación. Se verifica que el total del carrito coincida con el importe cobrado y con el valor del pedido. Va de último para recorrer todo el sistema, y si falla, las pruebas anteriores ayudan a localizar el problema.

## Pregunta 2

1. `C - E - D`. Antes del test, el logger imprime C, durante el test, se imprime E, y al finalizar D.
2. No se imprime A. El test "ver catalogo" no solicita el fixture `user`, que es donde se encuentra la impresión de A.
3. Sí se ejecuta de todas formas, ya que tiene `{auto:true}`, lo que hace que Playwright lo ejecute aunque el test no lo incluya en sus parámetros.
4. Los workers comparten la misma cuenta en la aplicación. Si otro test cambia la contraseña, el inicio de sesión puede fallar al usar la contraseña que está en el código:
   ```ts
   await use({ email: 'qa@tienda.com', password: 'Clave123*' });
   ```
   Para corregirlo, se puede crear una cuenta real de prueba con un correo único para cada ejecución del test, pasar las credenciales a `use`, y eliminar la cuenta al terminar.

---

# Bloque 2

## 1. Preguntas al Product Owner

Al analizar los criterios de aceptación de la historia de usuario HU-07, se identifican algunas ambigüedades que deben aclararse antes o durante las pruebas:

- **Criterio 1:**
  - ¿Qué opciones exactas de ordenamiento deben existir (ascendente/descendente por precio)?
  - ¿El filtro por precio se basa en rangos predefinidos o en un control deslizante de mínimo a máximo? ¿Deben funcionar de manera conjunta sin reiniciarse si se utilizan las dos (filtrar + ordenar)?
- **Criterio 2:** en la descripción de la historia de usuario se menciona "cambiar sus cantidades", pero en este criterio en específico solo menciona elegir la cantidad del producto desde la página del producto.
  - ¿Si el cliente quisiera modificar la cantidad del producto luego de ser agregado en el carrito también lo puede hacer desde la página del producto o lo deberá hacerlo directamente en la vista del carrito? y otra pregunta sería:
  - ¿Qué ocurre si el cliente desde la vista del producto lo agrega y posteriormente lo vuelve a agregar con otra cantidad, esas cantidades se suman en el carrito o se crean duplicados en el carrito?
- **Criterio 3:** ¿Cómo se le confirma visualmente al usuario? ¿Es un mensaje toast emergente, cambio temporal en el texto del botón? y ¿Cuánto tiempo debe permanecer visible?
- **Criterio 4:** solo para aclarar ¿Cuenta la cantidad total de productos distintos?
- **Criterio 5:** ¿El total del carrito es únicamente la suma de los subtotales o incluye otros precios adicionales como impuestos/envío?
- **Criterio 6:** ¿Cuándo el cliente le da eliminar aparece un mensaje para confirmar la eliminación o se elimina inmediatamente? ¿El cliente también puede eliminar el producto del carrito desde la vista del producto así como lo agregamos también desde la vista?
- **Criterio 7:** Cuando se dice "límite razonable" no es claro, ¿Cuál es la cantidad que corresponde a ese límite razonable o depende del stock que haya del producto? ¿Qué mensaje de error debe mostrarse si el usuario intenta superar ese límite?

---

## 2. Casos de prueba

### CASO DE PRUEBA 1

- **ID:** CP-CART-001
- **Nombre:** Ordenar y filtrar listado de productos por precio (Positivo CA1)
- **Módulo:** Catálogo/Búsqueda
- **Precondiciones:** El cliente registrado tiene sesión iniciada y se encuentra en el catálogo principal.
- **Datos de prueba:**
  - Orden: `Price (Low - High)`
  - Rango de precio: `$10` a `$30`
- **Pasos:**
  1. Ingresar a la página principal
  2. Seleccionar `Price (Low - High)` en el selector sort
  3. Ajustar el filtro de precio entre `$10` y `$30`
  4. Verificar los productos listados
- **Resultado esperado:** se muestran únicamente productos con precios dentro del rango `$10` - `$30`, ordenados estrictamente de menor a mayor valor.
- **Resultado obtenido:** El filtro aplica el rango, pero el ordenamiento mezcla productos de mayor precio antes que otros más económicos.
- **Estado:** Fallido

### CASO DE PRUEBA 2

- **ID:** CP-CART-002
- **Nombre:** Agregar producto con cantidad valida desde su ficha (Positivo - CA2, CA3, CA4)
- **Módulo:** Detalle de Producto/Carrito
- **Precondiciones:** cliente autenticado, car
- **Datos de prueba:**
  - Producto: `Combination Pliers`
  - Cantidad: `2`
- **Pasos:**
  1. Abrir la ficha del producto `Combination Pliers`.
  2. Establecer la cantidad en `2`.
  3. Hacer clic en `Add to cart`.
  4. Observar la notificación y el icono del carrito.
- **Resultado esperado:** El sistema muestra un mensaje de confirmación (toast) y el contador del ícono del carrito se actualiza a 2.
- **Resultado obtenido:** Aparece el toast de confirmación y el ícono del carrito muestra 2.
- **Estado:** Aprobado

### CASO DE PRUEBA 3

- **ID:** CP-CART-003
- **Nombre:** Visualizar precios unitarios, subtotales y total en el carrito
- **Módulo:** Carrito de compras
- **Precondiciones:** Cliente autenticado con al menos dos productos distintos en el carrito
- **Datos de prueba:**
  - Ítem 1: `Combination Pliers` (`$14.15 x 2`)
  - Ítem 2: `Claw Hammer` (`$11.48 x 1`)
- **Pasos:**
  1. Hacer clic en el ícono del carrito.
  2. Revisar cada fila de productos.
  3. Comparar la suma de subtotales con el Total mostrado.
- **Resultado esperado:** Cada producto muestra su precio unitario, cantidad y subtotal correcto; el total general es exactamente `$39.78`.
- **Resultado obtenido:** Se visualizan los precios individuales y la suma coincide con el total inicial.
- **Estado:** Aprobado

### CASO DE PRUEBA 4

- **ID:** CP-CART-004
- **Nombre:** Actualizar cantidad de un producto dentro del carrito
- **Módulo:** Carrito de Compras
- **Precondiciones:** Cliente autenticado en la vista del carrito con 1 unidad de `Bolt Cutters` (`$48.41`).
- **Datos de prueba:**
  - Producto: `Bolt Cutters`
  - Nueva cantidad: `2`
- **Pasos:**
  1. Ir a la vista del carrito.
  2. Cambiar el campo de cantidad de `1` a `2`.
  3. Presionar Enter o salir del campo.
  4. Verificar el subtotal, el total y el ícono del carrito.
- **Resultado esperado:** El subtotal y el total se recalculan a `$96.82` y el ícono del carrito refleja 2 unidades.
- **Resultado obtenido:** El total general del carrito no se actualiza correctamente o queda desfasado respecto al nuevo subtotal.
- **Estado:** Fallido

### CASO DE PRUEBA 5

- **ID:** CP-CART-005
- **Nombre:** Eliminar producto del carrito y verificar actualización
- **Módulo:** Carrito de Compras
- **Precondiciones:** Cliente autenticado con 2 productos distintos en el carrito (3 unidades en total).
- **Datos de prueba:**
  - Producto a eliminar: `Claw Hammer` (1 unidad)
- **Pasos:**
  1. Abrir la vista del carrito.
  2. Hacer clic en el botón eliminar (`X`) del ítem `Claw Hammer`.
  3. Verificar la lista, el total y el ícono superior.
- **Resultado esperado:** El producto se elimina de la tabla, el total resta su importe y el contador del ícono disminuye a 2.
- **Resultado obtenido:** El ítem desaparece de la tabla, pero el contador del ícono superior mantiene el valor anterior sin actualizarse.
- **Estado:** Fallido

### CASO DE PRUEBA 6

- **ID:** CP-CART-006
- **Nombre:** Intentar agregar cantidad cero o negativa
- **Módulo:** Detalle de Producto
- **Precondiciones:** Cliente autenticado en la ficha de un producto disponible.
- **Datos de prueba:**
  - Producto: `Combination Pliers`
  - Cantidad: `0` y `-1`
- **Pasos:**
  1. Abrir la ficha del producto.
  2. Ingresar `0` en el campo de cantidad e intentar pulsar `Add to cart`.
  3. Repetir ingresando `-1`.
- **Resultado esperado:** El sistema impide agregar valores <= 0 o restablece el mínimo a 1 mostrando validación.
- **Resultado obtenido:** El campo bloquea/corrige valores menores a 1 y no añade artículos nulos al carrito.
- **Estado:** Aprobado

---

## 3. Reporte de errores

### Error #1: Ordenamiento por precio defectuoso en el catálogo

- **Título:** El selector de ordenamiento por precio (`Price: Low - High` / `High - Low`) no ordena numéricamente los productos (Incumple CA-01).
- **Pasos para reproducir:**
  1. Ir a la página principal de [https://with-bugs.practicesoftwaretesting.com](https://with-bugs.practicesoftwaretesting.com).
  2. En el menú `Sort`, seleccionar `Price (Low - High)`.
  3. Observar los precios de las tarjetas de productos mostradas.
- **Resultado esperado:** Los productos deben mostrarse estrictamente en orden ascendente desde el menor precio al mayor precio.
- **Resultado obtenido:** Se listan productos con precios altos antes que productos más económicos.
- **Captura de pantalla:**  
  ![Error #1: Ordenamiento por precio defectuoso](./evidencias/error-1-ordenamiento-precio.png)

### Error #2: Cálculo incorrecto del total general del carrito al editar cantidades

- **Título:** El total de la compra en el carrito no se recalcula correctamente tras modificar la cantidad de un producto (Incumple CA-05).
- **Pasos para reproducir:**
  1. Agregar `Bolt Cutters` (`$48.41`) al carrito e ingresar a la vista del carrito.
  2. Cambiar la cantidad de `1` a `2` en el campo numérico del ítem y presionar `Enter`.
  3. Revisar el valor del campo `Total` al final de la tabla.
- **Resultado esperado:** El total de la compra debe actualizarse exactamente a `$96.82`.
- **Resultado obtenido:** El total general mantiene un monto desfasado que no corresponde a la suma de los subtotales actuales.
- **Captura de pantalla:**  
  ![Error #2: Cálculo incorrecto del total general](./evidencias/error-2-calculo-total-carrito.png)

### Error #3: Desincronización del contador en el ícono del carrito

- **Título:** El ícono del carrito en la barra superior no actualiza el número de artículos tras eliminar un producto (Incumple CA-04 y CA-06).
- **Pasos para reproducir:**
  1. Agregar un producto al carrito y verificar que el ícono superior muestre `1`.
  2. Abrir el carrito y hacer clic en el botón eliminar (`X`) para vaciarlo.
  3. Observar el indicador numérico sobre el ícono del carrito en el encabezado.
- **Resultado esperado:** El contador del ícono del carrito debe actualizarse a `0` (o desaparecer) inmediatamente al eliminar el producto.
- **Resultado obtenido:** El contador conserva el número anterior hasta que se recarga manualmente la página.
- **Captura de pantalla:**  
  ![Error #3: Desincronización del contador en el ícono del carrito](./evidencias/error-3-contador-carrito.png)  
  ![Error #3: Detalle del contador del carrito](./evidencias/error-3-contador-carrito-detalle.png)
