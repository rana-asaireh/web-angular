import { Component, OnInit } from '@angular/core';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { CountriesList, FilterOptions, CitiesList } from '../../../../../shared/models/countries-and-cities.model';
import { CountriesAndCitiesService } from './countries-and-cities.service';
import { PAGINATION_INITIALS } from '../../../../../shared/constants';

@Component({
	selector: 'hyr-countries-and-cities',
	templateUrl: './countries-and-cities.component.html',
	styleUrls: ['./countries-and-cities.component.scss'],
})
export class CountriesAndCitiesComponent implements OnInit {
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	countriesList: CountriesList | null = null;
	searchQuery: any = {
		name: '',
	};
	citiesList: CitiesList | null = null;
	constructor(private countriesAndCitiesService: CountriesAndCitiesService) {}

	ngOnInit(): void {
		this.loading = true;
		this.countriesAndCitiesService.getCountriesList({ page: 1 }).subscribe(
			(res: CountriesList) => {
				this.loading = false;
				this.countriesList = res;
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
			this.setPagination(1, res.totalDocs, res.limit);
			this.countriesList = res;
			this.loading = true;
		});
	}

	submitCitiesSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.countriesAndCitiesService.getCountriesList({ name: query }).subscribe((res: CitiesList) => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.citiesList = res;
			this.loading = true;
		});
	}

	changeCitiesPage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loading = true;
		this.countriesAndCitiesService
			.getCountriesList({ page: event, name: this.searchQuery.name })
			.subscribe((res: CitiesList) => {
				this.citiesList = res;
				this.loading = false;
			});
	}
}
