import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { LanguagesList } from 'src/app/shared/models/languages.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { LanguagesService } from './languages.service';

@Component({
	selector: 'hyr-languages',
	templateUrl: './languages.component.html',
	styleUrls: ['./languages.component.scss'],
})
export class LanguagesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	languagesList: LanguagesList | null = null;
	searchQuery: any = {
		name: '',
		status: '',
	};
	type: any;

	constructor(
		private languagesService: LanguagesService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadLanguages();
	}

	loadLanguages(): void {
		this.loading = true;
		this.languagesService
			.getLanguagesList(
				{
					page: this.pagination.page,
					name: this.searchQuery.name,
					status: this.searchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: LanguagesList) => {
					this.loading = false;
					this.languagesList = res;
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
				this.languagesService.deleteLanguage(item._id, this.type).subscribe(
					() => {
						this.toastService.show('Deleted Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadLanguages();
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
				this.languagesService.createLanguage(result.name, this.type, 0).subscribe(
					() => {
						this.loading = false;
						this.loadLanguages();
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
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.languagesService.updateLanguage(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.loading = false;
						this.loadLanguages();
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
		this.pagination.page = 1;
		this.loadLanguages();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadLanguages();
	}
}
