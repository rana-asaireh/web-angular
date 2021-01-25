import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { University, FilterOptions, UniversitiesList } from '../../../../shared/models/universities.model';
import { UniversitiesService } from './universities.service';
import { PAGINATION_INITIALS } from '../../../../shared/constants';
import { CountriesList, Country } from 'src/app/shared/models/countries-and-cities.model';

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
	constructor(private universitiesService: UniversitiesService) {}

	ngOnInit(): void {
		this.loadCountries();
	}

	loadCountries(): void {
		this.loading = true;
		this.universitiesService
			.getCountriesList({
				page: this.countriesPagination.page,
				name: this.countrySearchQuery.name,
				status: this.universitySearchQuery.status,
			})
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

	submitCountriesSearch({ query }: any): void {
		this.countrySearchQuery = query;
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

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {
		console.log('edit: ' + id);
	}

	submitUniversitiesSearch({ query }: any): void {
		this.universitySearchQuery = query;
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

	createNewCountry(): void {}
}
