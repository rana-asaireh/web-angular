import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import {
	CountriesList,
	FilterOptions,
	CitiesList,
	Country,
} from '../../../../shared/models/countries-and-cities.model';
import { CountriesAndCitiesService } from './countries-and-cities.service';
import {
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	PAGINATION_INITIALS,
	DROPDOWN_VALUES_SECTION_TYPES,
} from '../../../../shared/constants';
import { Router } from '@angular/router';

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

	constructor(private countriesAndCitiesService: CountriesAndCitiesService, private route: Router) {}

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

	createNewCountry(): void {}

	setPagination(pagination: Pagination, page: number, collectionSize: number, pageSize: number): void {
		if (pagination) {
			pagination.page = page;
			pagination.collectionSize = collectionSize;
			pagination.pageSize = pageSize;
		} else {
			pagination = PAGINATION_INITIALS;
		}
	}

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {
		console.log('edit: ' + id);
	}
}
