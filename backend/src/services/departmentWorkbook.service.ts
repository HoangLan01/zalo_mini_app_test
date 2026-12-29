import ExcelJS, { Cell, Worksheet } from 'exceljs';
import { AppError } from '../utils/appError';

export type DepartmentColumnMapping = {
  sheetName: string;
  nameColumn: number;
  codeColumn?: number;
  orderColumn?: number;
  activeColumn?: number;
};

export type ParsedDepartmentRow = {
  rowNumber: number;
  code: string | null;
  name: string;
  order: number;
  isActive: boolean;
  errors: string[];
};

const MAX_IMPORT_ROWS = 5000;

const isFormulaCell = (cell: Cell) =>
  Boolean(cell.value && typeof cell.value === 'object' && 'formula' in cell.value);

const getCellText = (worksheet: Worksheet, rowNumber: number, columnNumber?: number) => {
  if (!columnNumber) return '';
  return worksheet.getRow(rowNumber).getCell(columnNumber).text.trim();
};

const assertMappedCellIsNotFormula = (
  worksheet: Worksheet,
  rowNumber: number,
  columnNumber: number | undefined,
  label: string,
  errors: string[]
) => {
  if (!columnNumber) return;
  if (isFormulaCell(worksheet.getRow(rowNumber).getCell(columnNumber))) {
    errors.push(`${label} không được là công thức Excel`);
  }
};

const parseOrder = (value: string, errors: string[]) => {
  if (!value) return 0;
  const parsed = Number(value.replace(',', '.'));
  if (!Number.isInteger(parsed) || parsed < 0) {
    errors.push('Thứ tự phải là số nguyên không âm');
    return 0;
  }
  return parsed;
};

const parseActive = (value: string, errors: string[]) => {
  if (!value) return true;
  const normalized = value
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (['1', 'true', 'co', 'hoat dong', 'active'].includes(normalized)) return true;
  if (['0', 'false', 'khong', 'ngung hoat dong', 'inactive'].includes(normalized)) return false;
  errors.push('Trạng thái phải là Có/Không, True/False, 1/0 hoặc Hoạt động/Ngừng hoạt động');
  return true;
};

const loadWorkbook = async (buffer: Buffer) => {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
  } catch {
    throw new AppError(
      'INVALID_XLSX_FILE',
      'Không thể đọc tệp Excel. Vui lòng chọn tệp .xlsx hợp lệ.',
      400
    );
  }
  if (workbook.worksheets.length === 0) {
    throw new AppError('EMPTY_XLSX_FILE', 'Tệp Excel không có sheet dữ liệu.', 400);
  }
  return workbook;
};

export const inspectDepartmentWorkbook = async (buffer: Buffer) => {
  const workbook = await loadWorkbook(buffer);
  return {
    sheets: workbook.worksheets.map((worksheet) => ({
      name: worksheet.name,
      rowCount: Math.max(0, worksheet.actualRowCount - 1),
      columns: Array.from({ length: worksheet.actualColumnCount }, (_, index) => ({
        index: index + 1,
        header:
          worksheet
            .getRow(1)
            .getCell(index + 1)
            .text.trim() || `Cột ${index + 1}`,
      })),
      sampleRows: Array.from(
        { length: Math.min(5, Math.max(0, worksheet.actualRowCount - 1)) },
        (_, offset) => {
          const rowNumber = offset + 2;
          return {
            rowNumber,
            values: Array.from({ length: worksheet.actualColumnCount }, (__, index) =>
              worksheet
                .getRow(rowNumber)
                .getCell(index + 1)
                .text.trim()
            ),
          };
        }
      ),
    })),
  };
};

export const parseDepartmentWorkbook = async (
  buffer: Buffer,
  mapping: DepartmentColumnMapping
): Promise<ParsedDepartmentRow[]> => {
  const workbook = await loadWorkbook(buffer);
  const worksheet = workbook.getWorksheet(mapping.sheetName);
  if (!worksheet) {
    throw new AppError(
      'XLSX_SHEET_NOT_FOUND',
      'Không tìm thấy sheet đã chọn trong tệp Excel.',
      400
    );
  }

  const columns = [
    mapping.nameColumn,
    mapping.codeColumn,
    mapping.orderColumn,
    mapping.activeColumn,
  ].filter((value): value is number => Boolean(value));
  if (columns.some((column) => column < 1 || column > worksheet.actualColumnCount)) {
    throw new AppError('INVALID_XLSX_MAPPING', 'Cột ánh xạ nằm ngoài phạm vi của sheet.', 400);
  }

  const dataRowCount = Math.max(0, worksheet.actualRowCount - 1);
  if (dataRowCount > MAX_IMPORT_ROWS) {
    throw new AppError(
      'XLSX_TOO_MANY_ROWS',
      `Tệp Excel có ${dataRowCount} dòng; giới hạn là ${MAX_IMPORT_ROWS} dòng.`,
      400
    );
  }

  const rows: ParsedDepartmentRow[] = [];
  for (let rowNumber = 2; rowNumber <= worksheet.actualRowCount; rowNumber += 1) {
    const name = getCellText(worksheet, rowNumber, mapping.nameColumn).replace(/\s+/g, ' ');
    const code = getCellText(worksheet, rowNumber, mapping.codeColumn).replace(/\s+/g, ' ');
    const orderText = getCellText(worksheet, rowNumber, mapping.orderColumn);
    const activeText = getCellText(worksheet, rowNumber, mapping.activeColumn);
    if (!name && !code && !orderText && !activeText) continue;

    const errors: string[] = [];
    assertMappedCellIsNotFormula(worksheet, rowNumber, mapping.nameColumn, 'Tên đơn vị', errors);
    assertMappedCellIsNotFormula(worksheet, rowNumber, mapping.codeColumn, 'Mã đơn vị', errors);
    assertMappedCellIsNotFormula(worksheet, rowNumber, mapping.orderColumn, 'Thứ tự', errors);
    assertMappedCellIsNotFormula(worksheet, rowNumber, mapping.activeColumn, 'Trạng thái', errors);
    if (!name) errors.push('Thiếu tên đơn vị');
    if (name.length > 255) errors.push('Tên đơn vị vượt quá 255 ký tự');
    if (code.length > 50) errors.push('Mã đơn vị vượt quá 50 ký tự');

    rows.push({
      rowNumber,
      code: code || null,
      name,
      order: parseOrder(orderText, errors),
      isActive: parseActive(activeText, errors),
      errors,
    });
  }

  if (rows.length === 0) {
    throw new AppError('EMPTY_XLSX_DATA', 'Sheet đã chọn không có dòng dữ liệu.', 400);
  }
  return rows;
};
