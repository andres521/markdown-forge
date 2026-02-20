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
} from "docx";
import { Lexer, Token, Tokens } from "marked";

const TABLE_BORDER: ITableCellBorders = {
  top: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
  left: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
  right: { style: BorderStyle.SINGLE, size: 1, color: "999999" },
};

function parseInlineText(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const regex =
    /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|__(.+?)__|_(.+?)_|~~(.+?)~~|`(.+?)`)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      runs.push(new TextRun({ text: text.slice(lastIndex, match.index) }));
    }

    if (match[2]) {
      runs.push(new TextRun({ text: match[2], bold: true, italics: true }));
    } else if (match[3]) {
      runs.push(new TextRun({ text: match[3], bold: true }));
    } else if (match[5]) {
      runs.push(new TextRun({ text: match[5], bold: true }));
    } else if (match[4]) {
      runs.push(new TextRun({ text: match[4], italics: true }));
    } else if (match[6]) {
      runs.push(new TextRun({ text: match[6], italics: true }));
    } else if (match[7]) {
      runs.push(
        new TextRun({
          text: match[7],
          strike: true,
        })
      );
    } else if (match[8]) {
      runs.push(
        new TextRun({
          text: match[8],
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

function processTokens(tokens: Token[]): Paragraph[] {
  const paragraphs: Paragraph[] = [];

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
            children: parseInlineText(heading.text),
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
            children: parseInlineText(para.text),
            spacing: { after: 200 },
          })
        );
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
          paragraphs.push(
            new Paragraph({ spacing: { before: 120 } })
          );
          paragraphs.push(docxTable as unknown as Paragraph);
          paragraphs.push(
            new Paragraph({ spacing: { after: 120 } })
          );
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
        const innerParagraphs = processTokens(bq.tokens);
        for (const p of innerParagraphs) {
          paragraphs.push(
            new Paragraph({
              ...p,
              indent: { left: 720 },
              border: {
                left: { style: BorderStyle.SINGLE, size: 6, color: "cccccc", space: 10 },
              },
            })
          );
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
              children: parseInlineText((token as { text: string }).text),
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
        ],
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
              children: parseInlineText(cell.text),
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
                    children: parseInlineText(cell.text),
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

  const children = processTokens(tokens);

  // Tables need to be added as direct children of the section, not wrapped in paragraphs
  const sectionChildren: (Paragraph | Table)[] = [];
  for (const child of children) {
    if (child instanceof Table) {
      sectionChildren.push(child);
    } else {
      sectionChildren.push(child as Paragraph);
    }
  }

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
