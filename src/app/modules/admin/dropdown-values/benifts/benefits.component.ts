import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { BenefitsList } from '@shared/models/benefits.model';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	getPaginationInitials,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { BenefitsService } from './benefits.service';

@Component({
	selector: 'hyr-benefits',
	templateUrl: './benefits.component.html',
	styleUrls: ['./benefits.component.scss'],
})
export class BenefitsComponent implements OnInit {
	loading = false;
	pagination: Pagination = getPaginationInitials();
	benefitsList: BenefitsList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	startWith = '';
	type = '';
	iconUrl = '';
	apiPaths = apiPaths;
	constructor(
		private benefitsService: BenefitsService,
		private route: Router,
		private translate: TranslateService,
		private toastService: ToastService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadBenefits();
	}

	loadBenefits(): void {
		this.loading = true;
		this.benefitsService
			.getBenefitsList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: BenefitsList) => {
					this.loading = false;
					this.benefitsList = res;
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

	onDelete(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(
				() => {
					this.benefitsService.deleteBenefit(item._id, this.type).subscribe(
						() => {
							this.toastService.show('Deleted Successfully', {
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							});
							this.loadBenefits();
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

	createNew(): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
				{
					inputName: 'icon',
					inputValue: '',
				},
			])
			.result.then(
				(result: any) => {
					this.loading = true;
					this.benefitsService.createBenefit(result.name, result.icon, this.type, 0).subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.created_successfully'),
								{
									classname: 'bg-success text-light',
									delay: TOAST_DEFAULT_DELAY,
								},
							);
							this.loading = false;
							this.loadBenefits();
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
	onEdit(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item[this.type],
				},
				{
					inputName: 'icon',
					inputValue: item.icon,
				},
			])
			.result.then(
				(result: any) => {
					this.loading = true;
					this.benefitsService
						.updateBenefit(item._id, result.name, result.icon, this.type, item.order)
						.subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.updated_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
								this.loading = false;
								this.loadBenefits();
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
		this.pagination.page = 1;
		this.loadBenefits();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadBenefits();
	}
}
