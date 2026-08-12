from pathlib import Path
import sys

from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph


SOURCE = Path(r"C:\Users\admin\Downloads\雪中飞KID_童装趋势与商品企划决策平台_PRD_V1.0.docx")
OUTPUT = Path(__file__).with_name("prd-extract.txt")


def iter_blocks(document):
    for child in document.element.body.iterchildren():
        if child.tag.endswith("}p"):
            yield Paragraph(child, document)
        elif child.tag.endswith("}tbl"):
            yield Table(child, document)


document = Document(SOURCE)
lines = [
    f"SOURCE\t{SOURCE}",
    f"PARAGRAPHS\t{len(document.paragraphs)}",
    f"TABLES\t{len(document.tables)}",
]

for index, block in enumerate(iter_blocks(document), start=1):
    if isinstance(block, Paragraph):
        text = " ".join(block.text.split())
        if text:
            lines.append(f"P\t{index}\t{block.style.name}\t{text}")
    else:
        lines.append(f"TABLE\t{index}\trows={len(block.rows)}\tcols={len(block.columns)}")
        for row_index, row in enumerate(block.rows, start=1):
            cells = [" ".join(cell.text.split()).replace("\t", " ") for cell in row.cells]
            lines.append(f"R\t{index}.{row_index}\t" + "\t".join(cells))

OUTPUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
sys.stdout.reconfigure(encoding="utf-8")
print(f"WROTE\t{OUTPUT}\t{len(lines)} lines")
