import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  Packer,
  ITableCellBorders,
  ExternalHyperlink,
  ImageRun,
  ParagraphChild,
} from "docx";
import { Lexer, Token, Tokens } from "marked";

type InlineChild = TextRun | ExternalHyperlink | ImageRun;

const TABLE_BORDER: ITableCellBorders = {
  top: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
  left: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
  right: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
};

async function fetchImageAsBuffer(url: string): Promise<{ buffer: ArrayBuffer; width: number; height: number } | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    const buffer = await blob.arrayBuffer();

    const dimensions = await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve({ width: 400, height: 300 });
      img.src = URL.createObjectURL(blob);
    });

    const maxWidth = 500;
    let { width, height } = dimensions;
    if (width > maxWidth) {
      height = Math.round((maxWidth / width) * height);
      width = maxWidth;
    }

    return { buffer, width, height };
  } catch {
    return null;
  }
}

function parseInlineText(text: string): InlineChild[] {
  const runs: InlineChild[] = [];
  const regex =
    /(\[([^\]]+)\]\(([^)]+)\)|\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|__(.+?)__|_(.+?)_|~~(.+?)~~|`(.+?)`)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(new TextRun({ text: text.slice(lastIndex, match.index) }));
    }

    if (match[2] && match[3]) {
      runs.push(
        new ExternalHyperlink({
          children: [
            new TextRun({
              text: match[2],
              color: "4472C4",
              underline: { type: "single" },
            }),
          ],
          link: match[3],
        })
      );
    } else if (match[4]) {
      runs.push(new TextRun({ text: match[4], bold: true, italics: true }));
    } else if (match[5]) {
      runs.push(new TextRun({ text: match[5], bold: true }));
    } else if (match[7]) {
      runs.push(new TextRun({ text: match[7], bold: true }));
    } else if (match[6]) {
      runs.push(new TextRun({ text: match[6], italics: true }));
    } else if (match[8]) {
      runs.push(new TextRun({ text: match[8], italics: true }));
    } else if (match[9]) {
      runs.push(
        new TextRun({
          text: match[9],
          strike: true,
        })
      );
    } else if (match[10]) {
      runs.push(
        new TextRun({
          text: match[10],
          font: "Courier New",
          shading: { fill: "f0f0f0", type: "clear", color: "auto" },
        })
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    runs.push(new TextRun({ text: text.slice(lastIndex) }));
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text }));
  }

  return runs;
}

async function processImageToken(token: Tokens.Generic & { href?: string; text?: string }): Promise<Paragraph | null> {
  const url = token.href;
  if (!url || !url.startsWith("http")) return null;

  const imageData = await fetchImageAsBuffer(url);
  if (!imageData) {
    return new Paragraph({
      children: parseInlineText(`[Imagen: ${token.text || url}]`) as ParagraphChild[],
      spacing: { after: 200 },
    });
  }

  return new Paragraph({
    children: [
      new ImageRun({
        data: imageData.buffer,
        transformation: { width: imageData.width, height: imageData.height },
        type: "png",
      }),
    ],
    spacing: { before: 120, after: 120 },
  });
}

async function processTokens(tokens: Token[]): Promise<(Paragraph | Table)[]> {
  const paragraphs: (Paragraph | Table)[] = [];

  for (const token of tokens) {
    switch (token.type) {
      case "heading": {
        const heading = token as Tokens.Heading;
        const level =
          heading.depth === 1
            ? HeadingLevel.HEADING_1
            : heading.depth === 2
            ? HeadingLevel.HEADING_2
            : heading.depth === 3
            ? HeadingLevel.HEADING_3
            : heading.depth === 4
            ? HeadingLevel.HEADING_4
            : heading.depth === 5
            ? HeadingLevel.HEADING_5
            : HeadingLevel.HEADING_6;

        paragraphs.push(
          new Paragraph({
            children: parseInlineText(heading.text) as ParagraphChild[],
            heading: level,
            spacing: { before: 240, after: 120 },
          })
        );
        break;
      }

      case "paragraph": {
        const para = token as Tokens.Paragraph;
        paragraphs.push(
          new Paragraph({
            children: parseInlineText(para.text) as ParagraphChild[],
            spacing: { after: 200 },
          })
        );
        break;
      }

      case "image": {
        const img = token as Tokens.Generic & { href?: string; text?: string };
        const imgParagraph = await processImageToken(img);
        if (imgParagraph) paragraphs.push(imgParagraph);
        break;
      }

      case "list": {
        const list = token as Tokens.List;
        const listItems = processListItems(list.items, list.ordered ?? false, 0);
        paragraphs.push(...listItems);
        break;
      }

      case "table": {
        const table = token as Tokens.Table;
        const docxTable = processTable(table);
        if (docxTable) {
          paragraphs.push(new Paragraph({ spacing: { before: 120 } }));
          paragraphs.push(docxTable);
          paragraphs.push(new Paragraph({ spacing: { after: 120 } }));
        }
        break;
      }

      case "code": {
        const code = token as Tokens.Code;
        const lines = code.text.split("\n");
        for (const line of lines) {
          paragraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: line || " ",
                  font: "Courier New",
                  size: 20,
                }),
              ],
              shading: { fill: "f5f5f5", type: "clear", color: "auto" },
              spacing: { before: 40, after: 40 },
              indent: { left: 360 },
            })
          );
        }
        break;
      }

      case "blockquote": {
        const bq = token as Tokens.Blockquote;
        const innerTokens = bq.tokens;
        for (const innerToken of innerTokens) {
          if ("text" in innerToken && typeof (innerToken as { text: string }).text === "string") {
            paragraphs.push(
              new Paragraph({
                children: parseInlineText((innerToken as { text: string }).text) as ParagraphChild[],
                indent: { left: 720 },
                border: {
                  left: { style: BorderStyle.SINGLE, size: 6, color: "4472C4", space: 15 },
                },
                shading: { fill: "f0f4ff", type: "clear", color: "auto" },
                spacing: { before: 60, after: 60 },
              })
            );
          }
        }
        break;
      }

      case "hr": {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun({ text: "" })],
            border: {
              bottom: { style: BorderStyle.SINGLE, size: 1, color: "cccccc" },
            },
            spacing: { before: 200, after: 200 },
          })
        );
        break;
      }

      case "space": {
        paragraphs.push(new Paragraph({ children: [] }));
        break;
      }

      default:
        if ("text" in token && typeof (token as { text: string }).text === "string") {
          paragraphs.push(
            new Paragraph({
              children: parseInlineText((token as { text: string }).text) as ParagraphChild[],
              spacing: { after: 200 },
            })
          );
        }
        break;
    }
  }

  return paragraphs;
}

function processListItems(
  items: Tokens.ListItem[],
  ordered: boolean,
  level: number
): Paragraph[] {
  const paragraphs: Paragraph[] = [];

  items.forEach((item, index) => {
    const bullet = ordered ? `${index + 1}.` : "•";
    const indent = level * 360 + 360;

    paragraphs.push(
      new Paragraph({
        children: [
          new TextRun({ text: `${bullet} ` }),
          ...parseInlineText(item.text),
        ] as ParagraphChild[],
        indent: { left: indent },
        spacing: { before: 40, after: 40 },
      })
    );

    if (item.tokens) {
      for (const subToken of item.tokens) {
        if (subToken.type === "list") {
          const subList = subToken as Tokens.List;
          paragraphs.push(
            ...processListItems(subList.items, subList.ordered ?? false, level + 1)
          );
        }
      }
    }
  });

  return paragraphs;
}

function processTable(table: Tokens.Table): Table | null {
  try {
    const headerCells = table.header.map(
      (cell) =>
        new TableCell({
          children: [
            new Paragraph({
              children: parseInlineText(cell.text) as ParagraphChild[],
              alignment: AlignmentType.CENTER,
            }),
          ],
          borders: TABLE_BORDER,
          shading: { fill: "e8e8e8", type: "clear", color: "auto" },
          width: { size: 100 / table.header.length, type: WidthType.PERCENTAGE },
        })
    );

    const headerRow = new TableRow({ children: headerCells, tableHeader: true });

    const dataRows = table.rows.map(
      (row) =>
        new TableRow({
          children: row.map(
            (cell) =>
              new TableCell({
                children: [
                  new Paragraph({
                    children: parseInlineText(cell.text) as ParagraphChild[],
                  }),
                ],
                borders: TABLE_BORDER,
                width: {
                  size: 100 / table.header.length,
                  type: WidthType.PERCENTAGE,
                },
              })
          ),
        })
    );

    return new Table({
      rows: [headerRow, ...dataRows],
      width: { size: 100, type: WidthType.PERCENTAGE },
    });
  } catch {
    return null;
  }
}

export async function convertMarkdownToDocx(markdown: string): Promise<Blob> {
  const lexer = new Lexer();
  const tokens = lexer.lex(markdown);

  const sectionChildren = await processTokens(tokens);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children: sectionChildren,
      },
    ],
    styles: {
      default: {
        document: {
          run: {
            font: "Calibri",
            size: 24,
          },
        },
        heading1: {
          run: {
            font: "Calibri",
            size: 52,
            bold: true,
            color: "1a1a2e",
          },
          paragraph: {
            spacing: { before: 360, after: 200 },
          },
        },
        heading2: {
          run: {
            font: "Calibri",
            size: 40,
            bold: true,
            color: "16213e",
          },
          paragraph: {
            spacing: { before: 280, after: 160 },
          },
        },
        heading3: {
          run: {
            font: "Calibri",
            size: 32,
            bold: true,
            color: "0f3460",
          },
          paragraph: {
            spacing: { before: 240, after: 120 },
          },
        },
      },
    },
  });

  return await Packer.toBlob(doc);
}
