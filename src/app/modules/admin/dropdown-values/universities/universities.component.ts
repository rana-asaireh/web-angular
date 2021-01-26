import { Component, OnInit } from '@angular/core';
import { CountriesList, Country } from 'src/app/shared/models/countries-and-cities.model';
import { Pagination } from 'src/app/shared/models/pagination.model';
import { ToastService } from 'src/app/shared/services/toast/toast.service';
import { PAGINATION_INITIALS, TOAST_DEFAULT_DELAY } from '../../../../shared/constants';
import { UniversitiesList } from '../../../../shared/models/universities.model';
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

	sectorsService: any;
	translate: any;
	constructor(
		private universitiesService: UniversitiesService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
	) {}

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

	onDelete(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation('Delete Sector', 'Are you sure you want to delete this sector ?')
			.result.then(() => {
				this.sectorsService.deleteSector(item._id, this.type).subscribe(
					() => {
						this.toastService.show('Deleted Successfully', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loadSectors();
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
	type(_id: any, type: any) {
		throw new Error('Method not implemented.');
	}
	loadSectors() {
		throw new Error('Method not implemented.');
	}
	createNew() {
		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('setting.dropdown_values.add_new_sector'), [
				{
					inputName: 'name',
					inputValue: '',
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.sectorsService.createSector(result.name, this.type, 0).subscribe(
					() => {
						this.loading = false;
						this.loadSectors();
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
			.openCreatePopup('settings.dropdown_values.update_sector', [
				{
					inputName: 'name',
					inputValue: item.name,
				},
			])
			.result.then((result: any) => {
				this.loading = true;
				this.sectorsService.updateSector(item._id, result.name, this.type, item.order).subscribe(
					() => {
						this.loading = false;
						this.loadSectors();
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
