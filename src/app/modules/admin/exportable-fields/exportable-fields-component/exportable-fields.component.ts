import { DndDropEvent } from 'ngx-drag-drop';
import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ExportableFieldsService } from '../exportable-fields.service';
import { Pagination } from '@shared/models/pagination.model';
import {
	ExportableField,
	ExportableFieldsDropEvent,
	ExportableFieldsList,
} from '@shared/models/exportable-fields.model';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';

@Component({
	selector: 'hyr-exportable-fields',
	templateUrl: './exportable-fields.component.html',
	styleUrls: ['./exportable-fields.component.scss'],
})
export class ExportableFieldsComponent implements OnInit {
	document = document;
	list!: ExportableFieldsList;
	excludeList: ExportableField[] = [];
	includedList: ExportableField[] = [];
	selectedFilter = 'active';
	pagination: Pagination = getPaginationInitials();
	currentlyDraggedIndex = -1;
	canUpdate = false;
	KEEP_TRANSLATIONS_PREFIX: string[] = [
		'job_request_limited',
		'years_of_experience_from',
		'expected_monthly_salary_from',
	];
	type!: string;

	constructor(
		private exportableFieldsService: ExportableFieldsService,
		private translate: TranslateService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.EXPORTABLE_FIELDS_UPDATE);
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.type = params.get('type') as string;
			this.loadFields(this.type);
		});
	}

	loadFields(type: string): void {
		this.exportableFieldsService
			.getList({
				type,
				page: this.pagination?.page,
				sort: 'order:asc',
				limit: 4000,
			})
			.subscribe(
				(res: ExportableFieldsList) => {
					res.docs.forEach((field: ExportableField) => {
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
					this.list = res;
					this.excludeList = res.docs.filter(field => !field.is_exportable) || [];
					this.includedList = res.docs.filter(field => field.is_exportable) || [];
					this.setPagination(res.page || 1, res.totalDocs, res.limit);
				},
				() => {},
				() => {},
			);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadFields(this.type);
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
			const notSelected: ExportableField[] = this.includedList.filter(field => !field.select) || [];
			this.includedList = notSelected;
			this.excludeList.push(...selected);
		}
		this.reorderLists();
	}

	onUpdate(): void {
		this.exportableFieldsService.update([...this.includedList, ...this.excludeList]).subscribe(
			() => {
				this.toastService.show(this.translate.instant('settings.exportable_fields.updated_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
			_ => {},
			() => {},
		);
	}

	reorderLists(): void {
		this.includedList.forEach((field, index) => {
			field.select = false;
			field.order = index + 1;
			field.is_exportable = true;
		});
		this.excludeList.forEach(field => {
			field.select = false;
			field.is_exportable = false;
			field.order = 0;
		});
	}

	keepTranslationPrefix(field: ExportableField): boolean {
		return this.KEEP_TRANSLATIONS_PREFIX.includes(field.name);
	}
}
