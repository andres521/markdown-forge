# MarkDown Forge — Documentación del Proyecto

## Descripción General

**MarkDown Forge** es una aplicación web que convierte archivos Markdown (`.md`) a documentos Word (`.docx`) directamente en el navegador, sin necesidad de servidores ni servicios externos.

## Stack Tecnológico

| Tecnología | Uso |
|---|---|
| Next.js 16 | Framework web (App Router) |
| TypeScript | Tipado estático |
| TailwindCSS v4 | Estilos y diseño responsivo |
| `docx` | Generación de archivos .docx |
| `marked` | Parseo de Markdown a tokens |
| `file-saver` | Descarga de archivos en el navegador |
| `lucide-react` | Iconos |

## Estructura del Proyecto

```
mdtodocx/
├── docs/                    # Documentación
│   ├── README.md            # Este archivo
│   └── MANUAL.md            # Manual de uso
├── src/
│   ├── app/
│   │   ├── globals.css      # Estilos globales
│   │   ├── layout.tsx       # Layout principal
│   │   └── page.tsx         # Página de entrada
│   ├── components/
│   │   └── MarkdownForge.tsx # Componente principal (UI)
│   └── lib/
│       └── md-to-docx.ts    # Motor de conversión MD → DOCX
├── start.bat                # Iniciar el proyecto (Windows)
├── package.json
└── README.md
```

## Arquitectura

La aplicación funciona **100% en el cliente**:

1. El usuario ingresa Markdown (escribiendo, pegando o arrastrando un archivo).
2. `marked` tokeniza el Markdown en una estructura de datos.
3. El módulo `md-to-docx.ts` recorre los tokens y construye un documento Word usando la librería `docx`.
4. `file-saver` permite descargar el `.docx` generado.

No hay API, no hay backend, no hay datos enviados a ningún servidor.

## Formatos Soportados en la Conversión

- **Títulos**: H1 (`#`) hasta H6 (`######`)
- **Texto enriquecido**: negrillas (`**`), cursivas (`*`), combinadas (`***`), tachado (`~~`)
- **Código**: en línea (`` ` ``) y bloques (` ``` `)
- **Listas**: numeradas y no numeradas, con anidamiento
- **Tablas**: con encabezados y bordes
- **Citas**: blockquotes (`>`)
- **Líneas horizontales**: (`---`)

## Desarrollo

```bash
# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev

# Compilar para producción
npm run build

# Iniciar en producción
npm start
```

## Licencia

Proyecto de uso libre.
