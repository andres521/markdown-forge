"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  Upload,
  FileDown,
  FileText,
  Anvil,
  Trash2,
  Eye,
  Code,
  ChevronDown,
  FileType,
} from "lucide-react";
import { marked } from "marked";
import { convertMarkdownToDocx } from "@/lib/md-to-docx";
import { convertMarkdownToPdf } from "@/lib/md-to-pdf";
import { saveAs } from "file-saver";

const SAMPLE_MD = `# Bienvenido a MarkDown Forge

Este es un ejemplo de documento Markdown para probar la conversión.

## Formato de texto

Puedes usar **negrillas**, *cursivas*, y ***ambas combinadas***.
También puedes usar ~~texto tachado~~ y \`código en línea\`.

## Enlaces

Visita [Google](https://www.google.com) o consulta la [documentación de Markdown](https://www.markdownguide.org).

## Imágenes

![Logo de Markdown](https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Markdown-mark.svg/208px-Markdown-mark.svg.png)

## Listas no numeradas

- Primer elemento
- Segundo elemento
- Tercer elemento con **negrilla**

## Listas numeradas

1. Paso uno
2. Paso dos
3. Paso tres

## Tablas

| Nombre | Edad | Ciudad |
|--------|------|--------|
| Ana | 28 | Madrid |
| Carlos | 35 | Lima |
| María | 42 | Bogotá |

## Código

\`\`\`
function saludo(nombre) {
  return "Hola, " + nombre;
}
\`\`\`

> Este es un bloque de cita que también se convierte correctamente.
> Puede contener **negrillas** y [enlaces](https://example.com).

---

*¡Arrastra un archivo .md o escribe tu propio contenido!*
`;

export default function MarkdownForge() {
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "source">("preview");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [htmlPreview, setHtmlPreview] = useState("");

  useEffect(() => {
    const renderMarkdown = async () => {
      const html = await marked(markdown);
      setHtmlPreview(html);
    };
    renderMarkdown();
  }, [markdown]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFile = useCallback((file: File) => {
    if (!file.name.endsWith(".md") && !file.name.endsWith(".markdown") && !file.name.endsWith(".txt")) {
      alert("Por favor, sube un archivo .md o .markdown");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setMarkdown(text);
      setFileName(file.name);
    };
    reader.readAsText(file);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleConvertDocx = async () => {
    if (!markdown.trim()) return;
    setIsConverting(true);
    setShowDropdown(false);
    try {
      const blob = await convertMarkdownToDocx(markdown);
      const outputName = fileName
        ? fileName.replace(/\.(md|markdown|txt)$/, ".docx")
        : "documento.docx";
      saveAs(blob, outputName);
    } catch (err) {
      console.error("Error al convertir a DOCX:", err);
      alert("Error al convertir el documento. Revisa la consola para más detalles.");
    } finally {
      setIsConverting(false);
    }
  };

  const handleConvertPdf = async () => {
    if (!markdown.trim()) return;
    setIsConverting(true);
    setShowDropdown(false);
    try {
      await convertMarkdownToPdf(markdown);
    } catch (err) {
      console.error("Error al convertir a PDF:", err);
      alert("Error al convertir a PDF. Revisa la consola para más detalles.");
    } finally {
      setIsConverting(false);
    }
  };

  const handleClear = () => {
    setMarkdown("");
    setFileName(null);
  };

  const handleLoadSample = () => {
    setMarkdown(SAMPLE_MD);
    setFileName(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
                <Anvil className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  MarkDown Forge
                </h1>
                <p className="text-xs text-slate-400 -mt-0.5">MD → DOCX / PDF</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleLoadSample}
                className="text-sm text-slate-500 hover:text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                Cargar ejemplo
              </button>
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  disabled={!markdown.trim() || isConverting}
                  className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2 rounded-xl font-medium text-sm shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none hover:scale-[1.02] active:scale-[0.98]"
                >
                  <FileDown className="w-4 h-4" />
                  {isConverting ? "Convirtiendo..." : "Descargar"}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
                </button>
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <button
                      onClick={handleConvertDocx}
                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      <FileType className="w-4 h-4 text-blue-500" />
                      <div className="text-left">
                        <p className="font-medium">Word (.docx)</p>
                        <p className="text-xs text-slate-400">Microsoft Word</p>
                      </div>
                    </button>
                    <div className="border-t border-slate-100" />
                    <button
                      onClick={handleConvertPdf}
                      className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-700 hover:bg-red-50 hover:text-red-700 transition-colors"
                    >
                      <FileDown className="w-4 h-4 text-red-500" />
                      <div className="text-left">
                        <p className="font-medium">PDF (.pdf)</p>
                        <p className="text-xs text-slate-400">Documento portátil</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative mb-6 border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-300 ${
            isDragging
              ? "border-indigo-400 bg-indigo-50 scale-[1.01]"
              : "border-slate-200 bg-white/60 hover:border-indigo-300 hover:bg-white/80"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            onChange={handleFileInput}
            className="hidden"
          />
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div
              className={`p-3 rounded-xl transition-colors ${
                isDragging ? "bg-indigo-100" : "bg-slate-100"
              }`}
            >
              <Upload
                className={`w-6 h-6 ${
                  isDragging ? "text-indigo-500" : "text-slate-400"
                }`}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">
                Arrastra y suelta tu archivo{" "}
                <span className="text-indigo-600">.md</span> aquí
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                o{" "}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-indigo-500 hover:text-indigo-700 underline underline-offset-2"
                >
                  selecciona un archivo
                </button>{" "}
                de tu computadora
              </p>
            </div>
            {fileName && (
              <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-lg">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span className="text-sm text-indigo-700 font-medium">
                  {fileName}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Editor & Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Editor */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  Entrada Markdown
                </span>
              </div>
              <button
                onClick={handleClear}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors px-2 py-1 rounded-md hover:bg-red-50"
              >
                <Trash2 className="w-3 h-3" />
                Limpiar
              </button>
            </div>
            <textarea
              value={markdown}
              onChange={(e) => {
                setMarkdown(e.target.value);
                setFileName(null);
              }}
              placeholder="Escribe o pega tu Markdown aquí..."
              className="flex-1 min-h-[500px] p-4 text-sm font-mono text-slate-800 bg-white resize-none focus:outline-none placeholder:text-slate-300"
              spellCheck={false}
            />
          </div>

          {/* Preview */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-600">
                  Vista Previa
                </span>
              </div>
              <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                <button
                  onClick={() => setActiveTab("preview")}
                  className={`text-xs px-3 py-1 rounded-md transition-all ${
                    activeTab === "preview"
                      ? "bg-white text-indigo-600 shadow-sm font-medium"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  Renderizado
                </button>
                <button
                  onClick={() => setActiveTab("source")}
                  className={`text-xs px-3 py-1 rounded-md transition-all ${
                    activeTab === "source"
                      ? "bg-white text-indigo-600 shadow-sm font-medium"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  HTML
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-[500px] p-6 overflow-auto">
              {activeTab === "preview" ? (
                <div
                  className="prose prose-slate prose-sm max-w-none
                    prose-headings:text-slate-800 prose-headings:font-bold
                    prose-h1:text-3xl prose-h1:border-b prose-h1:border-slate-200 prose-h1:pb-3
                    prose-h2:text-2xl
                    prose-h3:text-xl
                    prose-p:text-slate-600 prose-p:leading-relaxed
                    prose-strong:text-slate-800
                    prose-a:text-indigo-600
                    prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-indigo-600 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none
                    prose-pre:bg-slate-900 prose-pre:text-slate-100
                    prose-blockquote:border-indigo-300 prose-blockquote:bg-indigo-50/50 prose-blockquote:rounded-r-lg prose-blockquote:py-1
                    prose-table:border-collapse
                    prose-th:bg-slate-100 prose-th:border prose-th:border-slate-200 prose-th:px-3 prose-th:py-2
                    prose-td:border prose-td:border-slate-200 prose-td:px-3 prose-td:py-2
                    prose-hr:border-slate-200
                    prose-li:text-slate-600"
                  dangerouslySetInnerHTML={{ __html: htmlPreview }}
                />
              ) : (
                <pre className="text-xs font-mono text-slate-600 whitespace-pre-wrap break-words">
                  {htmlPreview}
                </pre>
              )}
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Títulos H1-H6", icon: "📝" },
            { label: "Negrillas & Cursivas", icon: "✨" },
            { label: "Listas & Tablas", icon: "📋" },
            { label: "Enlaces & Imágenes", icon: "🔗" },
            { label: "Código & Citas", icon: "💻" },
            { label: "Exportar DOCX & PDF", icon: "📄" },
          ].map((feature) => (
            <div
              key={feature.label}
              className="bg-white/70 border border-slate-200 rounded-xl p-4 text-center hover:bg-white hover:shadow-sm transition-all"
            >
              <span className="text-2xl">{feature.icon}</span>
              <p className="text-xs font-medium text-slate-600 mt-2">
                {feature.label}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/60 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-xs text-slate-400">
            MarkDown Forge — Convierte Markdown a Word y PDF directamente en tu navegador. Sin servidores, sin límites.
          </p>
        </div>
      </footer>
    </div>
  );
}
