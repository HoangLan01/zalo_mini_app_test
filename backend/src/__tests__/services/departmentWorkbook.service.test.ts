import ExcelJS from 'exceljs';
import {
  inspectDepartmentWorkbook,
  parseDepartmentWorkbook,
} from '../../services/departmentWorkbook.service';

const createWorkbookBuffer = async () => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Đơn vị');
  sheet.addRow(['STT', 'Mã đơn vị', 'Tên đơn vị', 'Trạng thái']);
  sheet.addRow([1, 'VP', 'Văn phòng', 'Hoạt động']);
  sheet.addRow([2, 'VH', 'Phòng Văn hóa', 'Không']);
  return Buffer.from(await workbook.xlsx.writeBuffer());
};

describe('departmentWorkbook.service', () => {
  it('inspects sheets, headers and sample rows without changing the workbook', async () => {
    const result = await inspectDepartmentWorkbook(await createWorkbookBuffer());

    expect(result.sheets).toHaveLength(1);
    expect(result.sheets[0]).toEqual(
      expect.objectContaining({
        name: 'Đơn vị',
        rowCount: 2,
        columns: [
          { index: 1, header: 'STT' },
          { index: 2, header: 'Mã đơn vị' },
          { index: 3, header: 'Tên đơn vị' },
          { index: 4, header: 'Trạng thái' },
        ],
      })
    );
    expect(result.sheets[0].sampleRows[0].values).toEqual(['1', 'VP', 'Văn phòng', 'Hoạt động']);
  });

  it('parses mapped rows and normalizes order/active values', async () => {
    const rows = await parseDepartmentWorkbook(await createWorkbookBuffer(), {
      sheetName: 'Đơn vị',
      orderColumn: 1,
      codeColumn: 2,
      nameColumn: 3,
      activeColumn: 4,
    });

    expect(rows).toEqual([
      {
        rowNumber: 2,
        code: 'VP',
        name: 'Văn phòng',
        order: 1,
        isActive: true,
        errors: [],
      },
      {
        rowNumber: 3,
        code: 'VH',
        name: 'Phòng Văn hóa',
        order: 2,
        isActive: false,
        errors: [],
      },
    ]);
  });

  it('marks formulas and invalid required values as row errors', async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Data');
    sheet.addRow(['Tên đơn vị', 'Thứ tự']);
    sheet.getCell('A2').value = { formula: 'CONCAT("A","B")', result: 'AB' };
    sheet.getCell('B2').value = -1;
    const rows = await parseDepartmentWorkbook(Buffer.from(await workbook.xlsx.writeBuffer()), {
      sheetName: 'Data',
      nameColumn: 1,
      orderColumn: 2,
    });

    expect(rows[0].errors).toEqual(
      expect.arrayContaining([
        'Tên đơn vị không được là công thức Excel',
        'Thứ tự phải là số nguyên không âm',
      ])
    );
  });

  it('rejects a workbook with a missing mapped sheet', async () => {
    await expect(
      parseDepartmentWorkbook(await createWorkbookBuffer(), {
        sheetName: 'Không tồn tại',
        nameColumn: 3,
      })
    ).rejects.toMatchObject({ code: 'XLSX_SHEET_NOT_FOUND', statusCode: 400 });
  });
});
