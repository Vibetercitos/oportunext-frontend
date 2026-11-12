# Design

El shell mantiene una barra lateral oscura de ancho fijo. En organizaciones y usuarios, el contenido restante se divide en lista de ancho fijo y detalle flexible, ambos con `min-width: 0` para que los textos largos no amplíen las columnas. El detalle de escritorio usa un grid de dos columnas para las tarjetas principales y una fila completa para auditoría.

Las listas usan los campos opcionales nuevos de la API y muestran un texto alternativo cuando aún no existe perfil. Los botones conservan las acciones actuales; solo cambia su presentación.
