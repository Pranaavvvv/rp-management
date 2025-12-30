from pypdf import PdfReader
import sys

pdf_path = "SYIT_Monika_Report_LaTeX_Template.pdf"
reader = PdfReader(pdf_path)

print("=" * 80)
print("PDF METADATA:")
print("=" * 80)
if reader.metadata:
    for key, value in reader.metadata.items():
        print(f"{key}: {value}")

print("\n" + "=" * 80)
print("FIRST PAGE TEXT (First 3000 chars):")
print("=" * 80)
text = reader.pages[0].extract_text()
print(text[:3000])

print("\n" + "=" * 80)
print("SECOND PAGE TEXT (First 1000 chars):")
print("=" * 80)
if len(reader.pages) > 1:
    text2 = reader.pages[1].extract_text()
    print(text2[:1000])
