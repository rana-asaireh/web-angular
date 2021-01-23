import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { University, FilterOptions, UniversitiesList } from '../../../../../shared/models/universities.model';
import { UniversitiesService } from './universities.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';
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
	searchQuery: any = {
		name: '',
	};
	universitiesList: UniversitiesList | null = null;
	selectedCountry: Country | null = null;
	constructor(private universitiesService: UniversitiesService) {}

	ngOnInit(): void {
		this.loading = true;
		this.universitiesService.getCountriesList({ page: 1 }).subscribe(
			(res: CountriesList) => {
				this.loading = false;
				this.countriesList = res;
				this.setCountriesPagination(res.page, res.totalDocs, res.limit);
			},
			() => {
				this.loading = false;
			},
			() => {
				this.loading = false;
			},
		);
	}

	setCountriesPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.countriesPagination) {
			this.countriesPagination.page = page;
			this.countriesPagination.collectionSize = collectionSize;
			this.countriesPagination.pageSize = pageSize;
		} else {
			this.countriesPagination = PAGINATION_INITIALS;
		}
	}
	setUniversitiesPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.universitiesPagination) {
			this.universitiesPagination.page = page;
			this.universitiesPagination.collectionSize = collectionSize;
			this.universitiesPagination.pageSize = pageSize;
		} else {
			this.universitiesPagination = PAGINATION_INITIALS;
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
		this.universitiesService.getCountriesList({ name: query }).subscribe((res: CountriesList) => {
			this.setCountriesPagination(1, res.totalDocs, res.limit);
			this.countriesList = res;
			this.loading = false;
		});
	}

	submitUniversitiesSearch({ query }: any): void {
		if (this.selectedCountry) {
			this.loading = true;
			this.searchQuery.name = query;
			this.universitiesService
				.geUniversitiesList({ name: query }, this.selectedCountry._id)
				.subscribe((res: UniversitiesList) => {
					this.setUniversitiesPagination(1, res.totalDocs, res.limit);
					this.universitiesList = res;
					this.loading = false;
				});
		}
	}

	changeUniversitiesPage(event: any): void {
		if (this.selectedCountry) {
			this.setUniversitiesPagination(
				event,
				this.universitiesPagination.collectionSize,
				this.universitiesPagination.pageSize,
			);
			this.loading = true;
			this.universitiesService
				.geUniversitiesList({ page: event, name: this.searchQuery.name }, this.selectedCountry._id)
				.subscribe((res: UniversitiesList) => {
					this.universitiesList = res;
					this.loading = false;
				});
		}
	}

	changeCountriesPage(event: any): void {
		if (this.selectedCountry) {
			this.setCountriesPagination(
				event,
				this.countriesPagination.collectionSize,
				this.countriesPagination.pageSize,
			);
			this.loading = true;
			this.universitiesService
				.getCountriesList({ page: event, name: this.searchQuery.name })
				.subscribe((res: CountriesList) => {
					this.countriesList = res;
					this.loading = false;
				});
		}
	}

	selectCountry(country: Country): void {
		this.selectedCountry = country;
		this.loadCountyUniversities(country._id);
	}

	loadCountyUniversities(countryId: string): void {
		this.loading = true;
		this.universitiesService.geUniversitiesList(this.universitiesPagination, countryId).subscribe(
			(res: UniversitiesList) => {
				this.loading = false;
				this.universitiesList = res;
				this.setUniversitiesPagination(res.page, res.totalDocs, res.limit);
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
