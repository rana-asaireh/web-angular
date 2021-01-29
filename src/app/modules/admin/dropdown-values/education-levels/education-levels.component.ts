import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DndDropEvent, DropEffect } from 'ngx-drag-drop';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { EducationLevelsList, FilterOptions } from '../../../../shared/models/education-levels.model';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { EducationLevelsService } from './education-levels.service';

@Component({
	selector: 'hyr-education-levels',
	templateUrl: './education-levels.component.html',
	styleUrls: ['./education-levels.component.scss'],
})
export class EducationLevelsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	educationLevelsList: EducationLevelsList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: any;

	sectorsService: any;
	constructor(
		private educationLevelsService: EducationLevelsService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadEducationLevel();
	}

	loadEducationLevel(): void {
		this.loading = true;
		this.educationLevelsService
			.getEducationLevelsList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
				(res: EducationLevelsList) => {
					this.loading = false;
					this.educationLevelsList = res;
					this.educationLevelsList.docs.sort((a, b) => a.order - b.order);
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
			this.pagination = PAGINATION_INITIALS;
		}
	}

	createNewEducationLevel(): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.educationLevelsService.createEducationLevel(result.name, this.type, 0).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.created_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loading = false;
						this.loadEducationLevel();
					},
					() => {
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			});
	}
	onEditEducationLevel(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(
				this.translate.instant(this.translate.instant('settings.dropdown_values.deleted_successfully')),
				[
					{
						inputName: 'name',
						inputValue: item.name,
					},
				],
			)
			.result.then((result: any) => {
				this.loading = true;
				this.educationLevelsService
					.updateEducationLevel(item._id, result.name, this.type, item.order)
					.subscribe(
						() => {
							this.toastService.show(
								this.translate.instant(
									this.translate.instant('settings.dropdown_values.deleted_successfully'),
								),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loading = false;
							this.loadEducationLevel();
						},
						() => {
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
			});
	}

	onDeleteEducationLevel(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.educationLevelsService.deleteEducationLevel(item._id, this.type).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadEducationLevel();
					},
					() => {
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			});
	}
	submitSearch($event: { query: any; filter: FilterOptions }): void {
		this.searchQuery.query = $event.query;
		this.searchQuery.status = $event.filter;
		this.loading = true;
		this.pagination.page = 1;
		this.loadEducationLevel();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadEducationLevel();
	}

	onDragged(item: any, list: any[], effect: DropEffect): void {
		if (effect === 'move') {
			const index = list.indexOf(item);
			list.splice(index, 1);
		}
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
				this.educationLevelsService
					.updateEducationLevel(item._id, item.name, this.type, index)
					.subscribe(() => {});
			}
		}
	}
}
