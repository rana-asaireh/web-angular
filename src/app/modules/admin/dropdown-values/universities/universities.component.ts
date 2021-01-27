import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { CountriesList, Country } from 'src/app/shared/models/countries-and-cities.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { UniversitiesList } from '../../../../shared/models/universities.model';
import { CountriesAndCitiesService } from '../countries-and-cities/countries-and-cities.service';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { UniversitiesService } from './universities.service';

@Component({
	selector: 'hyr-universities',
	templateUrl: './universities.component.html',
	styleUrls: ['./universities.component.scss'],
})
export class UniversitiesComponent implements OnInit {
	loading = false;
	countriesPagination: Pagination = PAGINATION_INITIALS;
	universitiesPagination: Pagination = { ...PAGINATION_INITIALS };
	countriesList: CountriesList | null = null;
	universitySearchQuery: any = {
		name: '',
		status: '',
	};
	universitiesList: UniversitiesList | null = null;
	selectedCountry: Country | null = null;
	countrySearchQuery: any = {
		name: '',
		status: '',
	};

	type: any;
	constructor(
		private universitiesService: UniversitiesService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
		private route: Router,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.loadCountries();
	}

	loadCountries(): void {
		this.loading = true;
		this.countriesAndCitiesService
			.getCountriesList(
				{
					page: this.countriesPagination.page,
					name: this.countrySearchQuery.name,
					status: this.universitySearchQuery.status,
				},
				this.type,
			)
			.subscribe(
				(res: CountriesList) => {
					this.loading = false;
					this.countriesList = res;
					this.setPagination(this.countriesPagination, res.page, res.totalDocs, res.limit);
				},
				() => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	submitCountriesSearch({ query, filter }: any): void {
		this.countrySearchQuery.name = query;
		this.countrySearchQuery.status = filter;
		this.countriesPagination.page = 1;
		this.loadCountries();
	}

	changeCountriesPage(event: any): void {
		this.setPagination(
			this.countriesPagination,
			event,
			this.countriesPagination.collectionSize,
			this.countriesPagination.pageSize,
		);
		this.loadCountries();
	}

	selectCountry(country: Country): void {
		this.selectedCountry = country;
		this.loadCountyUniversities();
	}

	setPagination(pagination: Pagination, page: number, collectionSize: number, pageSize: number): void {
		if (pagination) {
			pagination.page = page;
			pagination.collectionSize = collectionSize;
			pagination.pageSize = pageSize;
		} else {
			pagination = PAGINATION_INITIALS;
		}
	}

	createNewCountry(): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.countriesAndCitiesService.createCountry(result.name, this.type, 0).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.created_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loading = false;
						this.loadCountries();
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
	onEditCountry(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.countriesAndCitiesService.updateCountry(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loading = false;
						this.loadCountries();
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

	onDeleteCountry(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.countriesAndCitiesService.deleteCountry(item._id, this.type).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadCountries();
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
	createNewUniversity(): void {
		if (this.selectedCountry) {
			this.dropdownValuesPopupService
				.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
					{
						inputName: 'name',
						inputValue: '',
					},
				])
				.result.then((result: any) => {
					this.loading = true;
					this.universitiesService
						.createUniversity(result.name, this.type, 0, this.selectedCountry?._id || '')
						.subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.created_successfully'),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
								this.loading = false;
								this.loadCountyUniversities();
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
	}
	onEditUniversity(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.universitiesService
					.updateUniversity(item._id, result.name, this.type, item.order, this.selectedCountry?._id || '')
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
							this.loadCountyUniversities();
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

	onDeleteUniversity(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.universitiesService.deleteUniversity(item._id, this.type).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadCountyUniversities();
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
	submitUniversitiesSearch({ query, filter }: any): void {
		this.universitySearchQuery.name = query;
		this.universitySearchQuery.status = filter;
		this.universitiesPagination.page = 1;
		this.loadCountyUniversities();
	}

	changeUniversitiesPage(event: any): void {
		this.universitiesPagination.page = event;
		this.loadCountyUniversities();
	}

	loadCountyUniversities(): void {
		if (this.selectedCountry) {
			this.loading = true;
			this.universitiesService
				.geUniversitiesList(
					{
						page: this.universitiesPagination.page,
						name: this.universitySearchQuery.name,
						status: this.universitySearchQuery.status,
					},
					this.selectedCountry._id,
				)
				.subscribe(
					(res: UniversitiesList) => {
						this.loading = false;
						this.universitiesList = res;
						this.setPagination(this.universitiesPagination, res.page, res.totalDocs, res.limit);
					},
					() => {
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
		}
	}
}
