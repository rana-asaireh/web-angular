import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import {
	CountriesList,
	FilterOptions,
	CitiesList,
	Country,
} from '../../../../../shared/models/countries-and-cities.model';
import { CountriesAndCitiesService } from './countries-and-cities.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';

@Component({
	selector: 'hyr-countries-and-cities',
	templateUrl: './countries-and-cities.component.html',
	styleUrls: ['./countries-and-cities.component.scss'],
})
export class CountriesAndCitiesComponent implements OnInit {
	loading = false;
	citiesLoading = false;
	citiesPagination: Pagination = PAGINATION_INITIALS;
	countriesList: CountriesList | null = null;
	searchQuery: any = {
		name: '',
	};
	citiesList: CitiesList | null = null;
	selectedCountry: Country | null = null;
	constructor(private countriesAndCitiesService: CountriesAndCitiesService) {}

	ngOnInit(): void {
		this.loading = true;
		this.countriesAndCitiesService.getCountriesList({ page: 1 }).subscribe(
			(res: CountriesList) => {
				this.loading = false;
				this.countriesList = res;
				this.setCitiesPagination(res.page, res.totalDocs, res.limit);
			},
			() => {
				this.loading = false;
			},
			() => {
				this.loading = false;
			},
		);
	}

	setCitiesPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.citiesPagination) {
			this.citiesPagination.page = page;
			this.citiesPagination.collectionSize = collectionSize;
			this.citiesPagination.pageSize = pageSize;
		} else {
			this.citiesPagination = PAGINATION_INITIALS;
		}
	}

	onDelete(id: string): void {
		console.log('delete: ' + id);
	}
	onEdit(id: string): void {
		console.log('edit: ' + id);
	}

	submitCountriesSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.countriesAndCitiesService.getCountriesList({ name: query }).subscribe((res: CountriesList) => {
			this.setCitiesPagination(1, res.totalDocs, res.limit);
			this.countriesList = res;
			this.loading = false;
		});
	}

	submitCitiesSearch({ query }: any): void {
		if (this.selectedCountry) {
			this.loading = true;
			this.searchQuery.name = query;
			this.countriesAndCitiesService.getCountriesList({ name: query }).subscribe((res: CitiesList) => {
				this.setCitiesPagination(1, res.totalDocs, res.limit);
				this.citiesList = res;
				this.loading = false;
			});
		}
	}

	changeCitiesPage(event: any): void {
		this.setCitiesPagination(event, this.citiesPagination.collectionSize, this.citiesPagination.pageSize);
		this.loading = true;
		this.countriesAndCitiesService
			.getCountriesList({ page: event, name: this.searchQuery.name })
			.subscribe((res: CitiesList) => {
				this.citiesList = res;
				this.loading = false;
			});
	}

	selectCountry(country: Country): void {
		this.selectedCountry = country;

		this.loadCountyCities(country._id);
	}

	loadCountyCities(countryId: string): void {
		this.loading = true;
		this.countriesAndCitiesService.getCitiesList(this.citiesPagination, countryId).subscribe(
			(res: CitiesList) => {
				this.loading = false;
				this.citiesList = res;
				this.setCitiesPagination(res.page, res.totalDocs, res.limit);
			},
			() => {
				this.loading = false;
			},
			() => {
				this.loading = false;
			},
		);
	}

	createNewCountry(): void {}
}
