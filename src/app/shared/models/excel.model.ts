import * as Excel from 'exceljs';

export interface DynamicExcelData {
	file: File;
	apiPath: string;
	crudType: CRUD;
	parseRow: (row: Excel.Row, header?: Excel.Row) => ExcelRowData;
	workSheetName: string;
	successMessage: string;
}

export interface ExcelRowData {
	[key: string]: string;
}

export enum CRUD {
	PUT = 'PUT',
	POST = 'POST',
}
