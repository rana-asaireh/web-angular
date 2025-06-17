import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TableAction, TableColumnDefinition } from './table.models';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';

@Component({
	selector: 'hyr-table',
	templateUrl: './table.component.html',
	styleUrls: ['./table.component.scss'],
})
export class TableComponent {
	@Input() columnDefinitions: TableColumnDefinition[] = [];
	@Input() rows: any[] = [];
	@Input() actions: TableAction[] = [];
	@Input() actionsHeaderLabel = 'settings.dictionary.actions_new';
	@Output() actionClicked = new EventEmitter<{ actionId: string; row: any }>();

	constructor(private localizedDatePipe: LocalizedDatePipe) {}

	onActionClick({ actionId, row }: { actionId: string; row: any }): void {
		this.actionClicked.emit({ actionId, row });
	}

	getColumnToolTip({ col, row }: { col: TableColumnDefinition; row: any }): string {
		const value = row[col.key];
		if (!value) {
			return '';
		}
		return col.dateFormat ? this.localizedDatePipe.transform(value, col.dateFormat) || '' : value;
	}
}
