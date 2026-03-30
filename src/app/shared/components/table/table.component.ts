import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TableAction, TableColumnDefinition } from './table.models';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';

@Component({
	selector: 'hyr-table',
	templateUrl: './table.component.html',
	styleUrls: ['./table.component.scss'],
})
export class TableComponent<T> {
	@Input() columnDefinitions: TableColumnDefinition[] = [];
	@Input() rows: T[] = [];
	@Input() actions: TableAction[] = [];
	@Input() actionsHeaderLabel = 'settings.dictionary.actions_new';
	@Output() actionClicked = new EventEmitter<{ actionId: string; row: T }>();

	constructor(private localizedDatePipe: LocalizedDatePipe) {}

	onActionClick({ actionId, row }: { actionId: string; row: T }): void {
		this.actionClicked.emit({ actionId, row });
	}

	getColumnValue({ col, row }: { col: TableColumnDefinition; row: T }): string {
		const value = typeof col.key === 'function' ? col.key(row) : ((row[col.key as keyof T] as unknown) as string);
		if (!value) {
			return col?.placeholder || '-';
		}
		return col?.dateFormat ? this.localizedDatePipe.transform(value, col.dateFormat) || '' : value;
	}
}
