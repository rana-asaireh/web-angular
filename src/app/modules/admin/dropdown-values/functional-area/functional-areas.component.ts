import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { FunctionalAreasList } from 'src/app/shared/models/functional-areas.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { FunctionalAreasService } from './functional-areas.service';

@Component({
	selector: 'hyr-functional-areas',
	templateUrl: './functional-areas.component.html',
	styleUrls: ['./functional-areas.component.scss'],
})
export class FunctionalAreasComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	functionalAreasList: FunctionalAreasList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: string = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;

	constructor(
		private functionalAreasService: FunctionalAreasService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadFunctionalAreas();
	}

	loadFunctionalAreas(): void {
		this.loading = true;
		this.functionalAreasService
			.getFunctionalAreasList(
				{ page: this.pagination.page, name: this.searchQuery.name, status: this.searchQuery.status },
				this.type,
			)
			.subscribe(
				(res: FunctionalAreasList) => {
					this.loading = false;
					this.functionalAreasList = res;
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
				this.translate.instant('settings.dropdown_values.delete_functional_area'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete_this_functional_area'),
			)
			.result.then(() => {
				this.functionalAreasService.deleteFunctionalArea(item._id, this.type).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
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
			.openCreatePopup(this.translate.instant('setting.dropdown_values.add_new_functional_area'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.functionalAreasService.createFunctionalArea(result.name, this.type, 0).subscribe(
					() => {
						this.toastService.show('Created Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loading = false;
						this.loadFunctionalAreas();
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
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update_functional_area'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.functionalAreasService
					.updateFunctionalArea(item._id, result.name, this.type, item.order)
					.subscribe(
						() => {
							this.toastService.show('Updated  Successfully', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loadFunctionalAreas();
							this.loading = false;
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
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.pagination.pageSize = 1;
		this.loadFunctionalAreas();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadFunctionalAreas();
	}
}
