import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class TableService {
	generateTable<T>({
		data,
		headers,
		rowGenerator,
		styles = '',
		headerStyles = '',
	}: {
		data: T[];
		headers?: string[];
		rowGenerator: (item: T, rowIndex: number) => string;
		styles?: string;
		headerStyles?: string;
	}): string {
		if (!data || data.length === 0) {
			return '';
		}

		const tableHeader = headers?.length
			? `<thead><tr>${headers?.map(header => `<th style="${headerStyles}">${header}</th>`).join('')}</tr></thead>`
			: '';

		const tableBody = data.map(rowGenerator).join('');

		return `<table style="${styles}">${tableHeader}<tbody>${tableBody}</tbody></table>`;
	}

	generateRow({
		cells,
		styles = 'border: 1px solid #000;',
		directionStyle = '',
		rowIndex,
	}: {
		cells: string[];
		styles?: string;
		directionStyle?: string;
		rowIndex: string;
	}): string {
		return `<tr style="${styles}">${cells
			.map(
				(cell, index) => `<td style="${styles} ${directionStyle}">
				<input style="border:none; width:95%; text-align: center;" type="text" name="_${index}_${rowIndex}" value="${
					cell || ''
				}" />
				</td>`,
			)
			.join('')}</tr>`;
	}
}
