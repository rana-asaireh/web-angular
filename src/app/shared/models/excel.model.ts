import * as Excel from 'exceljs';

export interface DynamicExcelData {
	file: File;
	apiPath: string;
	crudType: CRUD;
	parseRow: (row: Excel.Row, header?: Excel.Row) => any;
	workSheetName: string;
	successMessage: string;
}

export enum CRUD {
	PUT = 'PUT',
	POST = 'POST',
}
