import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	DROPDOWN_VALUES_SECTION_TYPES,
	PAGINATION_INITIALS,
	TOAST_DEFAULT_DELAY,
} from '../../../../shared/constants';
import { CitiesList, CountriesList, Country } from '../../../../shared/models/countries-and-cities.model';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { CountriesAndCitiesService } from './countries-and-cities.service';

@Component({
	selector: 'hyr-countries-and-cities',
	templateUrl: './countries-and-cities.component.html',
	styleUrls: ['./countries-and-cities.component.scss'],
})
export class CountriesAndCitiesComponent implements OnInit {
	loading = false;
	countriesPagination: Pagination = { ...PAGINATION_INITIALS };
	countriesList: CountriesList | null = null;
	selectedCountry: Country | null = null;
	citiesPagination: Pagination = { ...PAGINATION_INITIALS };
	citiesList: CitiesList | null = null;
	countrySearchQuery: any = {
		name: '',
		status: '',
	};
	citySearchQuery: any = {
		name: '',
		status: '',
	};
	type = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;

	constructor(
		private countriesAndCitiesService: CountriesAndCitiesService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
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
					status: this.countrySearchQuery.status,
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
		this.loadCountyCities();
	}

	loadCountyCities(): void {
		if (this.selectedCountry) {
			this.loading = true;
			this.countriesAndCitiesService
				.getCitiesList(
					{
						page: this.citiesPagination.page,
						name: this.citySearchQuery.name,
						status: this.citySearchQuery.status,
					},
					this.selectedCountry?._id,
					this.type,
				)
				.subscribe(
					(res: CitiesList) => {
						this.loading = false;
						this.citiesList = res;
						this.setPagination(this.citiesPagination, res.page, res.totalDocs, res.limit);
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
	submitCitiesSearch({ query, filter }: any): void {
		this.citySearchQuery.name = query;
		this.citySearchQuery.status = filter;
		this.citiesPagination.pageSize = 1;
		this.loadCountyCities();
	}

	changeCitiesPage(event: any): void {
		if (this.selectedCountry) {
			this.loading = true;
			this.countriesAndCitiesService
				.getCitiesList(
					{ page: event, name: this.citySearchQuery.name, status: this.citySearchQuery.status },
					this.selectedCountry?._id,
					this.type,
				)
				.subscribe((res: CitiesList) => {
					this.citiesList = res;
					this.loading = false;
					this.setPagination(this.citiesPagination, res.page, res.totalDocs, res.limit);
				});
		}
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
	createNewCity(): void {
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
					this.countriesAndCitiesService
						.createCity(result.name, this.type, 0, this.selectedCountry?._id || '')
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
								this.loadCountyCities();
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
	onEditCity(item: any): void {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.countriesAndCitiesService.updateCity(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loading = false;
						this.loadCountyCities();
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

	onDeleteCity(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				this.translate.instant('Delete'),
				this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete'),
			)
			.result.then(() => {
				this.countriesAndCitiesService.deleteCity(item._id, this.type).subscribe(
					() => {
						this.toastService.show(
							this.translate.instant('settings.dropdown_values.deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadCountyCities();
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
