# Diseño

El botón `+ Vista guardada` abre un diálogo con nombre obligatorio y resumen de criterios. Una lista de vistas guardadas permite aplicar o borrar cada vista. Cada registro conserva estado, pestaña, búsqueda, departamento y orden; al aplicar se restablece la primera página y se consulta la API si cambia el estado. Se usa almacenamiento local versionado y se recupera el formato anterior como `Mi vista` cuando exista. Los datos almacenados se validan antes de usarlos; si el navegador rechaza el almacenamiento, se muestra un error.
