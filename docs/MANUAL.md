# MarkDown Forge — Manual de Uso

## Inicio Rápido

1. Ejecuta `start.bat` (Windows) o `npm run dev` en la terminal.
2. Abre `http://localhost:3000` en tu navegador.
3. ¡Listo! Ya puedes convertir Markdown a Word.

---

## Interfaz

La interfaz se divide en tres secciones principales:

### 1. Zona de Carga (Drag & Drop)

En la parte superior encontrarás un área donde puedes:

- **Arrastrar y soltar** un archivo `.md` directamente desde tu explorador de archivos.
- **Hacer clic en "selecciona un archivo"** para abrir el selector de archivos.
- Se aceptan archivos `.md`, `.markdown` y `.txt`.

### 2. Editor Markdown (Panel Izquierdo)

- Escribe o pega tu contenido Markdown directamente.
- La app incluye un **ejemplo precargado** para que veas cómo funciona.
- Puedes usar el botón **"Limpiar"** para vaciar el editor.
- Usa **"Cargar ejemplo"** en el header para restaurar el contenido de muestra.

### 3. Vista Previa (Panel Derecho)

- Muestra el Markdown renderizado en **tiempo real**.
- Tiene dos modos:
  - **Renderizado**: muestra cómo se verá el documento.
  - **HTML**: muestra el código HTML generado (útil para depuración).

---

## Conversión a Word

1. Escribe o carga tu Markdown.
2. Haz clic en el botón **"Descargar DOCX"** (esquina superior derecha).
3. El archivo `.docx` se descargará automáticamente.
4. Ábrelo con Microsoft Word, LibreOffice Writer o Google Docs.

### Nombre del archivo

- Si cargaste un archivo (ej: `mi-documento.md`), el DOCX se llamará `mi-documento.docx`.
- Si escribiste directamente, se llamará `documento.docx`.

---

## Sintaxis Markdown Soportada

### Títulos

```markdown
# Título 1
## Título 2
### Título 3
#### Título 4
##### Título 5
###### Título 6
```

### Texto enriquecido

```markdown
**negrilla**
*cursiva*
***negrilla y cursiva***
~~tachado~~
`código en línea`
```

### Listas

```markdown
- Elemento no numerado
- Otro elemento
  - Sub-elemento

1. Primer paso
2. Segundo paso
3. Tercer paso
```

### Tablas

```markdown
| Columna 1 | Columna 2 | Columna 3 |
|-----------|-----------|-----------|
| Dato 1    | Dato 2    | Dato 3    |
| Dato 4    | Dato 5    | Dato 6    |
```

### Bloques de código

````markdown
```javascript
function saludo() {
  console.log("Hola mundo");
}
```
````

### Citas

```markdown
> Esta es una cita
> que puede ocupar varias líneas.
```

### Línea horizontal

```markdown
---
```

---

## Solución de Problemas

| Problema | Solución |
|---|---|
| La app no inicia | Verifica que Node.js esté instalado (`node -v`). Ejecuta `npm install` primero. |
| El DOCX no se descarga | Revisa la consola del navegador (F12) para ver errores. |
| Las tablas no se ven bien | Asegúrate de usar la sintaxis correcta con `|` y `---`. |
| El archivo .md no se carga | Verifica que la extensión sea `.md`, `.markdown` o `.txt`. |

---

## Requisitos del Sistema

- **Node.js** 18 o superior
- **npm** 9 o superior
- Navegador moderno (Chrome, Firefox, Edge, Safari)
