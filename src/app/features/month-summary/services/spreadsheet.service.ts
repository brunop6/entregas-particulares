import { Injectable } from '@angular/core';
import { Delivery, PRICE_PER_PACKAGE } from '../../../core/deliveries';
import {
  SPREADSHEET_COLUMN_WIDTHS,
  SPREADSHEET_SHEET_NAME,
  spreadsheetFileName,
  spreadsheetRows,
} from '../models/month-summary.model';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** RF-XLS: builds the month spreadsheet on the device and downloads it. */
@Injectable({ providedIn: 'root' })
export class SpreadsheetService {
  async download(month: string, rows: readonly Delivery[]): Promise<void> {
    const XLSX = await import('xlsx');
    const sheet = XLSX.utils.aoa_to_sheet(spreadsheetRows(rows, PRICE_PER_PACKAGE));
    sheet['!cols'] = SPREADSHEET_COLUMN_WIDTHS.map((wch) => ({ wch }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, SPREADSHEET_SHEET_NAME);
    const data = XLSX.write(book, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;

    const url = URL.createObjectURL(new Blob([data], { type: XLSX_MIME }));
    const link = document.createElement('a');
    link.href = url;
    link.download = spreadsheetFileName(month);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
