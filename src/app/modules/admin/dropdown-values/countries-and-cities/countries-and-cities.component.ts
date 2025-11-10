import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { CitiesList, CountriesList, Country } from '@shared/models/countries-and-cities.model';
import { DropdownValuesPopupService } from '../popups/popup.service';
import { CountriesAndCitiesService } from './countries-and-cities.service';
import { UniversitiesService } from '../universities/universities.service';
import { Observable } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { DictionaryService } from '../../dictionary/services/dictionary.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials } from '@shared/constants/general';
import {
	DROPDOWN_VALUES_SECTION_TYPES,
	DROPDOWN_VALUES_SECTIONS_ROUTES,
	INPUT_BUILDER_TYPES,
} from '@shared/constants/inputs';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { UNIVERSITY_REGEX } from '@shared/constants/regex';
import { DictionaryLanguage } from '@shared/models/dictionary.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';

@Component({
	selector: 'hyr-countries-and-cities',
	templateUrl: './countries-and-cities.component.html',
	styleUrls: ['./countries-and-cities.component.scss'],
})
export class CountriesAndCitiesComponent implements OnInit {
	@Input() isUniversity = false;
	loading = false;
	countriesPagination: Pagination = getPaginationInitials();
	countriesList: CountriesList | null = null;
	selectedCountry: Country | null = null;
	citiesPagination: Pagination = getPaginationInitials();
	citiesList: CitiesList | null = null;
	countrySearchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	citySearchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	type = DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER;
	countriesSelectedFilter = FilterStatusOptions.ACTIVE;
	citiesSelectedFilter = FilterStatusOptions.ACTIVE;
	canCreateCountry = false;
	canUpdateCountry = false;
	canDeleteCountry = false;
	canCreateCity = false;
	canUpdateCity = false;
	canDeleteCity = false;
	canCreateUniversity = false;
	canUpdateUniversity = false;
	canDeleteUniversity = false;
	filterKey = 'custom_filter';
	languages: DictionaryLanguage[] = [];
	sort = '';
	currentUserLanguage = '';

	constructor(
		private countriesAndCitiesService: CountriesAndCitiesService,
		private route: Router,
		private translate: TranslateService,
		private dropdownValuesPopupService: DropdownValuesPopupService,
		private toastService: ToastService,
		private universitiesService: UniversitiesService,
		private currentUserService: CurrentUserService,
		private dictionaryService: DictionaryService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.sort = `created_at:desc`;
		this.type = this.route.url.includes(DROPDOWN_VALUES_SECTIONS_ROUTES.JOB_SEEKER)
			? DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
			: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST;
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.countriesSelectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.countrySearchQuery = { status: this.countriesSelectedFilter, name: this.countrySearchQuery.name };

			const page = +(params.get('page') || '1');
			this.citiesPagination.page =
				this.citiesList?.docs?.length && this.citiesList.docs.length / this.citiesPagination.pageSize >= page
					? page
					: 1;
			this.loadCountries(page);
		});
		this.initRoles();
		this.dictionaryService.getAllLanguages().subscribe(result => {
			this.languages = result;
		});
	}

	initRoles(): void {
		this.canCreateCountry = this.currentUserService.hasPermission(ADMIN_ROLES.COUNTRIES_CREATE);
		this.canUpdateCountry = this.currentUserService.hasPermission(ADMIN_ROLES.COUNTRIES_UPDATE);
		this.canDeleteCountry = this.currentUserService.hasPermission(ADMIN_ROLES.COUNTRIES_DELETE);
		this.canCreateCity = this.currentUserService.hasPermission(ADMIN_ROLES.CITIES_CREATE);
		this.canUpdateCity = this.currentUserService.hasPermission(ADMIN_ROLES.CITIES_UPDATE);
		this.canDeleteCity = this.currentUserService.hasPermission(ADMIN_ROLES.CITIES_DELETE);
		this.canCreateUniversity = this.currentUserService.hasPermission(ADMIN_ROLES.UNIVERSITIES_CREATE);
		this.canUpdateUniversity = this.currentUserService.hasPermission(ADMIN_ROLES.UNIVERSITIES_UPDATE);
		this.canDeleteUniversity = this.currentUserService.hasPermission(ADMIN_ROLES.UNIVERSITIES_DELETE);
	}

	loadCountries(page: number): void {
		this.loading = true;
		this.countriesAndCitiesService
			.getCountriesList(
				{
					page,
					name: this.countrySearchQuery.name,
					status: this.countrySearchQuery.status,
					sort: this.sort,
				},
				this.type,
			)
			.subscribe(
				(res: CountriesList) => {
					this.loading = false;
					this.countriesList = res;
					this.paginationService.setPagination(page, res.totalDocs, res.limit);
					this.setPagination(this.countriesPagination, page, res.totalDocs, res.limit);
				},
				() => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	submitCountriesSearch($event: { term: string; status: boolean }): void {
		if ($event.term !== undefined) {
			this.countrySearchQuery.name = $event.term;
		}
		if ($event.status !== undefined) {
			this.countrySearchQuery.status = $event.status;
		}
		this.countriesPagination.page = 1;
		this.loadCountries(1);
	}

	changeCountriesPage(event: any): void {
		this.setPagination(
			this.countriesPagination,
			event,
			this.countriesPagination.collectionSize,
			this.countriesPagination.pageSize,
		);
		this.paginationService.changePage(event);
	}

	selectCountry(country: Country): void {
		this.selectedCountry = country;
		this.loadCountryCities(1);
	}

	loadCountryCities(page: number): void {
		if (this.selectedCountry) {
			this.loading = true;
			let observable: Observable<CountriesList>;
			if (this.isUniversity) {
				observable = this.universitiesService.geUniversitiesList(
					{
						page,
						name: this.citySearchQuery.name,
						status: this.citySearchQuery.status,
						sort: this.sort,
					},
					this.selectedCountry?._id,
					this.type,
				);
			} else {
				observable = this.countriesAndCitiesService.getCitiesList(
					this.selectedCountry?._id,
					{
						page,
						name: this.citySearchQuery.name,
						status: this.citySearchQuery.status,
						sort: this.sort,
					},
					this.type,
				);
			}
			observable.subscribe(
				(res: CitiesList) => {
					this.loading = false;
					this.citiesList = res;
					this.setPagination(this.citiesPagination, page, res.totalDocs, res.limit);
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
	submitCitiesSearch(data: { term: string; [key: string]: unknown }): void {
		if (data.term !== undefined) {
			this.citySearchQuery.name = data.term;
		}
		if (data?.[this.filterKey] !== undefined) {
			this.citySearchQuery.status = data[this.filterKey];
			this.citiesSelectedFilter = this.citySearchQuery.status;
		}
		this.citiesPagination.page = 1;
		this.loadCountryCities(1);
	}

	changeCitiesPage(event: any): void {
		if (this.selectedCountry) {
			this.loading = true;
			let observable: Observable<CountriesList>;
			if (this.isUniversity) {
				observable = this.universitiesService.geUniversitiesList(
					{
						page: event,
						name: this.citySearchQuery.name,
						status: this.citySearchQuery.status,
						sort: this.sort,
					},
					this.selectedCountry?._id,
					this.type,
				);
			} else {
				observable = this.countriesAndCitiesService.getCitiesList(
					this.selectedCountry?._id,
					{
						page: event,
						name: this.citySearchQuery.name,
						status: this.citySearchQuery.status,
						sort: this.sort,
					},
					this.type,
				);
			}
			observable.subscribe((res: CitiesList) => {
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
		}
	}

	createNewCountry(): void {
		const translationFields = this.languages?.map(language => {
			return {
				inputName: language.abbreviation,
				inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
				inputValue: '',
			};
		});
		const translateTitle = this.translate.instant('settings.dropdown_values.create_new_dropdown_value', {
			dropdown_value: this.translate.instant('settings.dropdown_values.country'),
		});
		this.dropdownValuesPopupService
			.openCreatePopup(
				translateTitle,
				[
					{
						inputName: 'translations',
						inputValue: '',
						fields: translationFields,
					},
				],
				this.getNationalityInputs({}),
				'others.submit',
			)
			.result.then(
				(result: any) => {
					this.loading = true;
					const translations = {};
					const nationality_translations = {};
					Object.keys(result.translations)?.forEach((key: string) => {
						translations[key] = {
							[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
							[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
						};
						nationality_translations[key] = {
							[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]:
								result?.[this.getNationalityKey({ languageAbbreviation: key })],
							[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]:
								result?.[this.getNationalityKey({ languageAbbreviation: key })],
						};
					});

					result.name = result.translations?.EN || '';
					this.countriesAndCitiesService
						.createCountry({
							name: result.name,
							type: this.type,
							order: 0,
							translations,
							nationality_translations,
						})
						.subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.created_successfully'),
									{
										classname: 'bg-success text-light',
									},
								);
								this.loading = false;
								this.loadCountries(this.countriesPagination.page);
							},
							() => {
								this.loading = false;
							},
							() => {
								this.loading = false;
							},
						);
				},
				() => {},
			);
	}
	onEditCountry(item: any): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
				inputValue: item.translations[language.abbreviation][this.type] || '',
			};
		});
		this.dropdownValuesPopupService
			.openCreatePopup(
				this.translate.instant('settings.dropdown_values.update'),
				[
					{
						inputName: 'translations',
						inputValue: '',
						fields: translationFields,
					},
				],
				this.getNationalityInputs({ data: item }),
			)
			.result.then(
				(result: any) => {
					this.loading = true;
					result.name = result.translations?.EN || '';
					const translations = { ...item.translations };
					const nationalityTranslations = { ...item.nationality_translations };
					Object.keys(result.translations)?.forEach((key: string) => {
						translations[key][this.type] = result.translations[key];
						nationalityTranslations[key][this.type] =
							result?.[this.getNationalityKey({ languageAbbreviation: key })];
					});

					this.countriesAndCitiesService
						.updateCountry({
							id: item._id,
							name: result.name,
							type: this.type,
							order: item.order,
							translations,
							nationality_translations: nationalityTranslations,
						})
						.subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.updated_successfully'),
									{
										classname: 'bg-success text-light',
									},
								);
								this.loading = false;
								this.loadCountries(this.countriesPagination.page);
							},
							() => {
								this.loading = false;
							},
							() => {
								this.loading = false;
							},
						);
				},
				() => {},
			);
	}

	onDeleteCountry(item: any): void {
		const deleteMsg =
			this.type === DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER
				? 'settings.dropdown_values.universities_cities_linked_with_country_deleted'
				: 'settings.dropdown_values.cities_linked_with_country_deleted';
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				item[this.type + '_enabled']
					? this.translate.instant('settings.dropdown_values.delete')
					: this.translate.instant('settings.dropdown_values.restore'),
				item[this.type + '_enabled']
					? this.translate.instant(deleteMsg)
					: this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
			)
			.result.then(
				() => {
					this.countriesAndCitiesService
						.deleteCountry(item._id, this.type, !item[this.type + '_enabled'])
						.subscribe(
							() => {
								this.toastService.show(
									item[this.type + '_enabled']
										? this.translate.instant('settings.dropdown_values.deleted_successfully')
										: this.translate.instant('settings.dropdown_values.restored_successfully'),
									{
										classname: 'bg-success text-light',
									},
								);
								this.selectedCountry = null;
								this.loadCountries(this.countriesPagination.page);
							},
							() => {
								this.loading = false;
							},
							() => {
								this.loading = false;
							},
						);
				},
				() => {},
			);
	}
	createNewCity(): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
				inputValue: '',
			};
		});
		if (this.selectedCountry) {
			this.dropdownValuesPopupService
				.openCreatePopup(this.translate.instant('settings.dropdown_values.add'), [
					{
						inputName: 'translations',
						inputValue: '',
						...(this.isUniversity && { validations: { pattern: UNIVERSITY_REGEX, min: 4, max: 100 } }),
						...(this.isUniversity && {
							config: { custom_hint: 'validation.alpha_num_space_hint' },
						}),
						fields: translationFields,
					},
				])
				.result.then(
					(result: any) => {
						this.loading = true;
						result.name = result.translations?.EN || '';
						const translations = {};
						Object.keys(result.translations)?.forEach((key: string) => {
							translations[key] = {
								[DROPDOWN_VALUES_SECTION_TYPES.JOB_POST]: result.translations[key],
								[DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER]: result.translations[key],
							};
						});
						let observable;
						if (this.isUniversity) {
							observable = this.universitiesService.createUniversity(
								result.name,
								this.type,
								0,
								this.selectedCountry?._id || '',
								translations,
							);
						} else {
							observable = this.countriesAndCitiesService.createCity(
								result.name,
								this.type,
								0,
								this.selectedCountry?._id || '',
								translations,
							);
						}
						observable.subscribe(
							() => {
								this.toastService.show(
									this.translate.instant('settings.dropdown_values.created_successfully'),
									{
										classname: 'bg-success text-light',
									},
								);
								this.loading = false;
								this.loadCountryCities(this.citiesPagination.page);
							},
							() => {
								this.loading = false;
							},
							() => {
								this.loading = false;
							},
						);
					},
					() => {},
				);
		}
	}
	onEditCity(item: any): void {
		const translationFields = this.languages?.map((language: any) => {
			return {
				inputName: language.abbreviation,
				inputLabel: language.translations?.[this.currentUserLanguage]?.input_label || language.name,
				inputValue: item.translations[language.abbreviation][this.type] || '',
			};
		});

		this.dropdownValuesPopupService
			.openCreatePopup(this.translate.instant('settings.dropdown_values.update'), [
				{
					inputName: 'translations',
					inputValue: '',
					...(this.isUniversity && { validations: { pattern: UNIVERSITY_REGEX, min: 4, max: 100 } }),
					...(this.isUniversity && {
						config: { custom_hint: 'validation.alpha_num_space_hint' },
					}),
					fields: translationFields,
				},
			])
			.result.then(
				(result: any) => {
					result.name = result.translations?.EN || '';
					const translations = { ...item.translations };
					Object.keys(result.translations)?.forEach((key: string) => {
						translations[key][this.type] = result.translations[key];
					});
					this.loading = true;
					let observable;
					if (this.isUniversity) {
						observable = this.universitiesService.updateUniversity(
							item._id,
							result.name,
							this.type,
							item.order,
							this.selectedCountry?._id || '',
							translations as any,
						);
					} else {
						observable = this.countriesAndCitiesService.updateCity(
							item._id,
							result.name,
							this.type,
							item.order,
							translations,
						);
					}

					observable.subscribe(
						() => {
							this.toastService.show(
								this.translate.instant('settings.dropdown_values.updated_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.loading = false;
							this.loadCountryCities(this.citiesPagination.page);
						},
						() => {
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
				},
				() => {},
			);
	}

	onDeleteCity(item: any): void {
		this.dropdownValuesPopupService
			.openDeleteConfirmation(
				item[this.type + '_enabled']
					? this.translate.instant('settings.dropdown_values.delete')
					: this.translate.instant('settings.dropdown_values.restore'),
				item[this.type + '_enabled']
					? this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_delete')
					: this.translate.instant('settings.dropdown_values.are_you_sure_you_want_to_restore'),
			)
			.result.then(
				() => {
					let observable;
					if (this.isUniversity) {
						observable = this.universitiesService.deleteUniversity(
							item._id,
							this.type,
							!item[this.type + '_enabled'],
						);
					} else {
						observable = this.countriesAndCitiesService.deleteCity(
							item._id,
							this.type,
							!item[this.type + '_enabled'],
						);
					}
					observable.subscribe(
						() => {
							this.toastService.show(
								item[this.type + '_enabled']
									? this.translate.instant('settings.dropdown_values.deleted_successfully')
									: this.translate.instant('settings.dropdown_values.restored_successfully'),
								{
									classname: 'bg-success text-light',
								},
							);
							this.loadCountryCities(this.citiesPagination.page);
						},
						() => {
							this.loading = false;
						},
						() => {
							this.loading = false;
						},
					);
				},
				() => {},
			);
	}
	reset($event: { event: FormGroup; source: 'country' | 'city' }): void {
		$event.event.reset();
		if ($event.source === 'country') {
			this.filtersV2Service.resetFilters($event.event);
			this.countrySearchQuery = { status: 'active' };
			this.countriesSelectedFilter = FilterStatusOptions.ACTIVE;
			this.submitCountriesSearch({ term: '', status: this.countrySearchQuery.status });
		} else {
			this.citySearchQuery = { status: 'active' };
			this.citiesSelectedFilter = FilterStatusOptions.ACTIVE;
			this.submitCitiesSearch({ term: '', status: this.citySearchQuery.status });
		}
	}

	getNationalityInputs({ data }: { data?: Country }): DynamicInput[] {
		return this.languages?.map((language: any) => {
			const answer = data?.nationality_translations?.[language.abbreviation]?.[this.type] || '';
			return {
				key: this.getNationalityKey({ languageAbbreviation: language.abbreviation }),
				label: `settings.dropdown_values.nationality_${language.abbreviation}`,
				type: INPUT_BUILDER_TYPES.TEXT_INPUT,
				answer: answer ? [answer] : [],
				validations: { exists: true },
			};
		});
	}

	getNationalityKey({ languageAbbreviation }: { languageAbbreviation: string }): string {
		return `nationality_${languageAbbreviation}`;
	}
}
