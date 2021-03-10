import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	getPaginationInitials,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { ListService } from './list.service';
import { ApiPaths, Item, List } from '@shared/models/dropdown-values.model';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';
import { apiPaths } from '@shared/api-paths';

@Component({
	selector: 'hyr-list',
	templateUrl: './list.component.html',
	styleUrls: ['./list.component.scss'],
})
export class ListComponent implements OnInit {
	@Input() apiPathsObject: ApiPaths = {
		create: '',
		delete: '',
		list: '',
		update: '',
	};
	@Input() title = '';
	@Input() isDragAndDrop = false;
	@Input() showLettersFilter = false;
	loading = false;
	pagination: Pagination = getPaginationInitials();
	list: List | null = null;
	searchQuery: any = {
		name: '',
		status: 'Active',
	};
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;
	selectedFilter = 'Active';
	startWith = '';

	constructor(
		private listService: ListService,
		private route: Router,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private translate: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadItems();
	}

	loadItems(): void {
		this.loading = true;
		this.listService
			.getList(
				this.apiPathsObject,
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
					startWith: this.startWith,
					sortBy: this.isDragAndDrop ? 'order:asc' : '',
				},
				this.type,
			)
			.subscribe(
				(res: List) => {
					this.loading = false;
					this.list = res;
					this.setPagination(res.page, res.totalDocs, res.limit);
				},
				() => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
	}

	createNew(): void {
		const extraInputFields =
			this.apiPathsObject === apiPaths.admin.dropdownValues.experienceLevels
				? [
						{
							inputName: 'experienceTo',
							inputValue: '',
						},
						{
							inputName: 'experienceFrom',
							inputValue: '',
						},
				  ]
				: [];
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
				...extraInputFields,
			])
			.result.then(
				(result: any) => {
					this.loading = true;
					const objectToSave = {
						name: result.name,
						experience_from: result.experienceFrom || undefined,
						experience_to: result.experienceTo || undefined,
					};
					this.listService.createItem(this.apiPathsObject, objectToSave, this.type, 0).subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.created_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loading = false;
							this.loadItems();
						},
						error => {
							this.toastService.show(error?.error?.message, {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
				},
				() => {},
			);
	}

	onEdit(item: Item): void {
		const extraInputFields =
			this.apiPathsObject === apiPaths.admin.dropdownValues.experienceLevels
				? [
						{
							inputName: 'experienceTo',
							inputValue: (item as any).experience_to,
						},
						{
							inputName: 'experienceFrom',
							inputValue: (item as any).experience_from,
						},
				  ]
				: [];
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item[this.type] || item.name,
				},
				...extraInputFields,
			])
			.result.then(
				(result: any) => {
					const objectToSave = { ...item };
					objectToSave.name = result.name;
					(objectToSave as any).experience_from = result.experienceFrom || undefined;
					(objectToSave as any).experience_to = result.experienceTo || undefined;
					this.loading = true;
					this.listService.updateItem(this.apiPathsObject, item._id, this.type, objectToSave).subscribe(
						() => {
							this.loading = false;
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.updated_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loadItems();
						},
						error => {
							this.toastService.show(error?.error?.message, {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
				},
				() => {},
			);
	}

	onDelete(item: Item): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(
				() => {
					this.listService.deleteItem(this.apiPathsObject, item._id, this.type).subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.deleted_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loadItems();
						},
						error => {
							this.loading = false;
							this.toastService.show(error?.error?.message, {
								classname: 'bg-danger text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
						},
						() => {
							this.loading = false;
						},
					);
				},
				() => {},
			);
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.loadItems();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadItems();
	}

	onDrop(event: DndDropEvent, list?: any[]): void {
		if (list && (event.dropEffect === 'copy' || event.dropEffect === 'move')) {
			let index = event.index;

			if (typeof index === 'undefined') {
				index = list.length;
			}

			list.splice(index, 0, event.data);
			if (list[index]) {
				const item = list[index];
				const objectToSave = {
					...item,
					name: item[this.type],
					order: index,
				};
				this.listService.updateItem(this.apiPathsObject, item._id, this.type, objectToSave).subscribe(() => {});
			}
		}
	}

	onDragged(item: any, list: any[], effect: DropEffect): void {
		if (effect === 'move') {
			const index = list.indexOf(item);
			list.splice(index, 1);
		}
	}

	letterSelected(letter: string): void {
		this.startWith = letter;
		this.loadItems();
	}
}
