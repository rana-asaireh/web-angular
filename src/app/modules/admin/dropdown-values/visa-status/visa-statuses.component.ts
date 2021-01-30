import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { VisaStatusesList } from 'src/app/shared/models/visa-status.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { VisaStatusesService } from './visa-statuses.service';

@Component({
	selector: 'hyr-visa-statuses',
	templateUrl: './visa-statuses.component.html',
	styleUrls: ['./visa-statuses.component.scss'],
})
export class VisaStatusesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	visaStatusesList: VisaStatusesList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type = '';

	constructor(
		private visaStatusesService: VisaStatusesService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadVisaStatus();
	}
	loadVisaStatus(): void {
		this.loading = true;
		this.visaStatusesService
			.getVisaStatusesList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: VisaStatusesList) => {
					this.loading = false;
					this.visaStatusesList = res;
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
				this.visaStatusesService.deleteVisaStatus(item._id, this.type).subscribe(
					() => {
						this.toastService.show('Deleted Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadVisaStatus();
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
				this.visaStatusesService.createVisaStatus(result.name, this.type, 0).subscribe(
					() => {
						this.loading = false;
						this.loadVisaStatus();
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
				this.visaStatusesService.updateVisaStatus(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.loading = false;
						this.loadVisaStatus();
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
		this.loadVisaStatus();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.loadVisaStatus();
	}
}
