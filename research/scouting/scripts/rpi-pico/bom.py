import sys, zipfile, io, openpyxl
z = zipfile.ZipFile(sys.argv[1]); data = z.read(sys.argv[2])
wb = openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True)
for ws in wb.worksheets:
    print('== sheet', ws.title)
    for row in ws.iter_rows(values_only=True):
        if any(c is not None for c in row):
            print(' | '.join('' if c is None else str(c) for c in row)[:220])
