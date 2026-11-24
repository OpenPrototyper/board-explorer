import sys
import openpyxl

wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
for ws in wb.worksheets:
    print("=== sheet", ws.title, ws.max_row, ws.max_column)
    for row in ws.iter_rows(values_only=True):
        vals = [str(v).replace("\n", " ") for v in row if v is not None and str(v).strip()]
        if vals:
            print(" | ".join(vals))
