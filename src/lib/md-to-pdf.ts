import { marked } from "marked";

export async function convertMarkdownToPdf(markdown: string): Promise<void> {
  const html = await marked(markdown);

  const styledHtml = `
    <div style="
      font-family: 'Calibri', 'Segoe UI', Arial, sans-serif;
      font-size: 12pt;
      line-height: 1.6;
      color: #1a1a2e;
      max-width: 100%;
      padding: 0;
    ">
      <style>
        h1 {
          font-size: 26pt;
          font-weight: bold;
          color: #1a1a2e;
          border-bottom: 2px solid #e0e0e0;
          padding-bottom: 8px;
          margin-top: 24px;
          margin-bottom: 16px;
        }
        h2 {
          font-size: 20pt;
          font-weight: bold;
          color: #16213e;
          margin-top: 20px;
          margin-bottom: 12px;
        }
        h3 {
          font-size: 16pt;
          font-weight: bold;
          color: #0f3460;
          margin-top: 16px;
          margin-bottom: 10px;
        }
        h4, h5, h6 {
          font-weight: bold;
          color: #0f3460;
          margin-top: 12px;
          margin-bottom: 8px;
        }
        p {
          margin-bottom: 10px;
          text-align: justify;
        }
        a {
          color: #4472C4;
          text-decoration: underline;
        }
        strong { font-weight: bold; }
        em { font-style: italic; }
        del { text-decoration: line-through; color: #888; }
        code {
          font-family: 'Courier New', monospace;
          background-color: #f0f0f0;
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 10pt;
        }
        pre {
          background-color: #1e1e2e;
          color: #cdd6f4;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          font-size: 10pt;
          line-height: 1.5;
          margin: 12px 0;
        }
        pre code {
          background: none;
          padding: 0;
          color: inherit;
        }
        blockquote {
          border-left: 4px solid #4472C4;
          background-color: #f0f4ff;
          padding: 10px 16px;
          margin: 12px 0;
          border-radius: 0 6px 6px 0;
        }
        blockquote p {
          margin: 4px 0;
        }
        ul, ol {
          padding-left: 24px;
          margin-bottom: 10px;
        }
        li {
          margin-bottom: 4px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 12px 0;
          font-size: 11pt;
        }
        th {
          background-color: #e8e8e8;
          border: 1px solid #999;
          padding: 8px 12px;
          text-align: center;
          font-weight: bold;
        }
        td {
          border: 1px solid #999;
          padding: 8px 12px;
        }
        hr {
          border: none;
          border-top: 1px solid #ccc;
          margin: 20px 0;
        }
        img {
          max-width: 100%;
          height: auto;
          margin: 12px 0;
          border-radius: 4px;
        }
      </style>
      ${html}
    </div>
  `;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const html2pdf = (await import("html2pdf.js")).default as any;

  const container = document.createElement("div");
  container.innerHTML = styledHtml;
  document.body.appendChild(container);

  try {
    await html2pdf()
      .set({
        margin: [15, 15, 15, 15],
        filename: "documento.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] },
      })
      .from(container)
      .save();
  } finally {
    document.body.removeChild(container);
  }
}
