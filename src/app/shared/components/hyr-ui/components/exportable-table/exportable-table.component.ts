import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import {
	ExportableField,
	ExportableFieldsDropEvent,
	IncludedExecludedFieldsList,
} from '@shared/models/exportable-fields.model';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants/general';
import { DndDropEvent } from 'ngx-drag-drop';

@Component({
	selector: 'hyr-exportable-table',
	templateUrl: './exportable-table.component.html',
	styleUrls: ['./exportable-table.component.scss'],
})
export class ExportableTableComponent implements OnChanges {
	@Input() list!: IncludedExecludedFieldsList;
	@Input() canUpdate = false;
	@Input() KEEP_TRANSLATIONS_PREFIX?: string[];
	@Input() canReOrder = true;
	@Input() keyToFilterOn = 'is_exportable';
	@Input() showDisableFieldsToggle = false;
	@Input() includedListLabel = 'settings.exportable_fields.exportable_fields';
	@Input() excludedListLabel = 'settings.exportable_fields.not_exportable_fields_v1';
	@Output() tableUpdated = new EventEmitter();
	@Output() pageChanged = new EventEmitter();
	document = document;
	excludeList: ExportableField[] = [];
	includedList: ExportableField[] = [];
	selectedFilter = 'active';
	pagination: Pagination = getPaginationInitials();
	currentlyDraggedIndex = -1;
	type!: string;

	ngOnChanges(): void {
		if (this.list) {
			this.loadFields();
		}
	}

	loadFields(): void {
		this.list.docs.forEach((field: ExportableField) => {
			// if field is extra, use its name for translation, otherwise it will be translated from settings.
			const precessedFieldName =
				field.extra || this.keepTranslationPrefix(field)
					? field.name
					: `man_power_plan.${field.name.substring(
							field.name.includes('.') ? field.name.indexOf('.') + 1 : 0,
							field.name.length,
					  )}`;
			field.label = precessedFieldName;
		});
		this.excludeList = this.list.docs.filter(field => !field[this.keyToFilterOn]) || [];
		this.includedList = this.list.docs.filter(field => field[this.keyToFilterOn]) || [];
		this.setPagination(this.list.page || 1, this.list.totalDocs, this.list.limit);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: number): void {
		this.pageChanged.emit({ value: event });
	}

	onMoveUp(item: ExportableField): void {
		if (item.order > 1) {
			this.onDragMoved(item, this.includedList);
			const dropEvent: ExportableFieldsDropEvent = { data: item, index: item.order - 2 }; // item.order already gt index by 1
			this.onDrop(dropEvent, this.includedList);
		}
	}

	onMoveDown(item: ExportableField): void {
		this.onDragMoved(item, this.includedList);
		const dropEvent: ExportableFieldsDropEvent = { data: item, index: item.order }; // item.order already gt index by 1
		this.onDrop(dropEvent, this.includedList);
	}

	onMoveFirst(item: ExportableField): void {
		if (item.order > 1) {
			this.onDragMoved(item, this.includedList);
			const dropEvent: ExportableFieldsDropEvent = { data: item, index: 0 };
			this.onDrop(dropEvent, this.includedList);
		}
	}

	onMoveLast(item: ExportableField): void {
		if (item.order < this.includedList.length) {
			this.onDragMoved(item, this.includedList);
			const dropEvent: ExportableFieldsDropEvent = { data: item, index: this.includedList.length };
			this.onDrop(dropEvent, this.includedList);
		}
	}

	onDragMoved(item: ExportableField, list: ExportableField[]): void {
		const index = list.indexOf(item);
		list.splice(index, 1);
	}

	onDrop(event: DndDropEvent | ExportableFieldsDropEvent, list?: ExportableField[]): void {
		if (list) {
			let index = event.index;
			if (typeof index === 'undefined') {
				index = list.length;
			}
			event.data.order = index + 1;
			list.splice(index, 0, event.data);
		}
		this.reorderLists();
	}

	onInclude(includeAll = false): void {
		if (includeAll && this.excludeList.length) {
			this.includedList = [...this.excludeList, ...this.includedList];
			this.excludeList = [];
		} else if (this.excludeList) {
			const selected: ExportableField[] = this.excludeList.filter(field => field.select) || [];
			if (!selected.length) {
				return;
			}
			const notSelected: ExportableField[] = this.excludeList.filter(field => !field.select) || [];
			this.includedList.push(...selected);
			this.excludeList = notSelected;
		}
		this.reorderLists();
	}

	onExclude(excludeAll = false): void {
		if (excludeAll && this.includedList?.length) {
			this.excludeList = [...this.excludeList, ...this.includedList];
			this.includedList = [];
		} else if (this.includedList) {
			const selected: ExportableField[] = this.includedList.filter(field => field.select) || [];
			if (!selected.length) {
				return;
			}
			const notSelected: ExportableField[] = this.includedList.filter(field => !field.select) || [];
			this.includedList = notSelected;
			this.excludeList.push(...selected);
		}
		this.reorderLists();
	}

	onUpdate(): void {
		this.tableUpdated.emit({ includedList: this.includedList, excludedList: this.excludeList });
	}

	reorderLists(): void {
		this.includedList.forEach((field, index) => {
			field.select = false;
			field.order = index + 1;
			field[this.keyToFilterOn] = true;
		});
		this.excludeList.forEach(field => {
			field.select = false;
			field[this.keyToFilterOn] = false;
			field.order = 0;
		});
	}

	keepTranslationPrefix(field: ExportableField): boolean {
		if (this.KEEP_TRANSLATIONS_PREFIX) {
			return this.KEEP_TRANSLATIONS_PREFIX.includes(field.name);
		}
		return true;
	}
}
