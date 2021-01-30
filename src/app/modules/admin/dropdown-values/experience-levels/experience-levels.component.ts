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
import { ExperienceLevelsList } from '../../../../shared/models/experience-levels.model';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { ExperienceLevelsService } from './experience-levels.service';

@Component({
	selector: 'hyr-experience-levels',
	templateUrl: './experience-levels.component.html',
	styleUrls: ['./experience-levels.component.scss'],
})
export class ExperienceLevelsComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	experienceLevelsList: ExperienceLevelsList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type = '';

	constructor(
		private experienceLevelsService: ExperienceLevelsService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadExperienceLevels();
	}
	loadExperienceLevels(): void {
		this.loading = true;
		this.experienceLevelsService
			.getExperienceLevelsList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
				(res: ExperienceLevelsList) => {
					this.loading = false;
					this.experienceLevelsList = res;
					this.experienceLevelsList.docs.sort((a, b) => a.order - b.order);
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

	onDelete(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.experienceLevelsService.deleteExperienceLevels(item._id, this.type).subscribe(
					() => {
						this.toastService.show('Deleted Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadExperienceLevels();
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

	createNew(): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.experienceLevelsService.deleteExperienceLevels(result.name, this.type).subscribe(
					() => {
						this.loading = false;
						this.loadExperienceLevels();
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
	onEdit(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.deleted_successfully'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.experienceLevelsService
					.updateExperienceLevels(
						item._id,
						result.name,
						this.type,
						item.order,
						item.experience_from,
						item.experience_to,
					)
					.subscribe(
						() => {
							this.loading = false;
							this.loadExperienceLevels();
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

	submitSearch({ query, filter }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.page = 1;
		this.loadExperienceLevels();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.loadExperienceLevels();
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
				this.experienceLevelsService
					.updateExperienceLevels(
						item._id,
						item.name,
						this.type,
						index,
						item.experience_from,
						item.experience_to,
					)
					.subscribe(() => {});
			}
		}
	}
}
