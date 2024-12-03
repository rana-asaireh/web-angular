import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class TableService {
	generateTable<T>(params: {
		data: T[];
		headers?: string[];
		rowGenerator: (item: T) => string;
		styles?: string;
		headerStyles?: string;
	}): string {
		const { data, headers = [], rowGenerator, styles = '', headerStyles = '' } = params;

		if (!data || data.length === 0) {
			return '';
		}

		const headerRow = headers.length
			? `<thead><tr>${headers.map(header => `<th style="${headerStyles}">${header}</th>`).join('')}</tr></thead>`
			: '';

		const rows = data.map(rowGenerator).join('');
		return `<table style="${styles}">${headerRow}<tbody>${rows}</tbody></table>`;
	}

	generateRow(params: { columns: string[]; styles?: string }): string {
		const { columns, styles = '' } = params;

		return `<tr style="${styles}">${columns.map(col => `<td style="${styles}">${col || ''}</td>`).join('')}</tr>`;
	}
}
