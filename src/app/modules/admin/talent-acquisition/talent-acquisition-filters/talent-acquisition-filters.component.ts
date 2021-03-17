import { Component, OnInit } from '@angular/core';
import { combineLatest, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Filter } from '@shared/models/filter';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CountriesAndCitiesService } from '../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { FormGroup } from '@angular/forms';
// import { TalentAcquisitionService } from '../services/talent-acquisition.service';

@Component({
	selector: 'hyr-talent-acquisition-filters',
	templateUrl: './talent-acquisition-filters.component.html',
	styleUrls: ['./talent-acquisition-filters.component.scss'],
})
export class TalentAcquisitionFiltersComponent implements OnInit {
	form: FormGroup = new FormGroup({});
	constructor(
		private translate: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService, // private talentAcquisitionService: TalentAcquisitionService,
	) {}

	filterSections: Filter[] = [];
	searchTerm = '';

	ngOnInit(): void {
		this.loadFiltersData();
	}

	loadFiltersData(): void {
		combineLatest([this.getCountriesList().pipe(catchError(error => of(error)))]).subscribe(([countriesList]) => {
			this.filterSections = [
				{
					type: 'accordion',
					key: 'country',
					title: this.translate.instant('talent_acquisition.country'),
					children: this.getSectionChildren(countriesList),
				},
				{
					type: 'dropdown',
					key: 'experience_level',
					title: this.translate.instant('talent_acquisition.professional_information'),
					children: [],
				},
				{
					type: 'dropdown',
					key: 'educational_information',
					title: this.translate.instant('talent_acquisition.educational_information'),
					children: [],
				},
				{
					type: 'dropdown',
					key: 'demographically_information',
					title: this.translate.instant('talent_acquisition.demographically_information'),
					children: [],
				},
				{
					type: 'dropdown',
					key: 'personal_information',
					title: this.translate.instant('talent_acquisition.personal_information'),
					children: [],
				},
				{
					type: 'dropdown',
					key: 'other_information',
					title: this.translate.instant('talent_acquisition.other_information'),
					children: [],
				},
				{
					type: 'dropdown',
					key: 'uploaded_by',
					title: this.translate.instant('talent_acquisition.uploaded_by'),
					children: [],
				},
			];
		});
	}

	filterFormSubmitted(filtersData: any[]): void {
		let params = '';

		// generate query string
		for (const key of Object.keys(filtersData)) {
			if (key === 'country' || key === 'city' || key === 'sector') {
				Object.keys(filtersData[key])
					.filter(k => filtersData[key][k] === true)
					.map(filter => {
						if (filter) {
							params += `${key}=${filter}&`;
						}
					});
			} else if (filtersData[key]) {
				params += `${key}=${filtersData[key]}&`;
			}
		}

		params = params.replace('query', 'title');
	}

	getFilterItemIndex(key: string): number {
		return this.filterSections.findIndex((filter: Filter) => {
			return filter?.key === key;
		});
	}

	searchUpdated(event: any): void {
		console.log(event);
		if (event.key === 'country') {
			// maybe remove cities?
			this.filterSections = this.filterSections.filter(sectionObject => {
				return !sectionObject.key.includes('city');
			});
			this.getCountriesList(event?.event?.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.searchTerm = event?.event?.control?.value;
				this.filterSections[filterIndex] = {
					type: 'accordion',
					key: 'country',
					title: this.translate.instant('talent_acquisition.country'),
					children: this.getSectionChildren(data),
				};
			});
		} else if (event.key.includes('city')) {
			const countryId = event.key.replace('city', '');
			this.getCitiesList(countryId, event?.event?.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.searchTerm = event?.event?.control?.value;
				this.filterSections[filterIndex] = {
					type: 'accordion',
					key: 'city' + countryId,
					title: this.translate.instant('talent_acquisition.city'),
					children: this.getSectionChildren(data),
				};
			});
		}
	}

	dropDownSearched(event: any): void {
		this.searchTerm = event?.event?.data?.term;
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getCitiesList(countryId: string, query: string = ''): any {
		return this.countriesAndCitiesService.getCitiesList(
			countryId,
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}

	filterChanged({ section, formGroupValue }: any): void {
		if (section.key === 'country') {
			const keys = Object.keys(formGroupValue.country);

			this.filterSections = this.filterSections.filter(sectionObject => {
				return !sectionObject.key.includes('city');
			});

			let i = 0;
			for (const key of keys) {
				if (formGroupValue.country[key]) {
					this.getCitiesList(key).subscribe((data: any) => {
						this.filterSections.splice(1 + i, 0, {
							type: 'accordion',
							key: 'city' + key,
							title: this.translate.instant('talent_acquisition.city'),
							children: this.getSectionChildren(data),
						});
						i = i + 1;
					});
				}
			}
		} else if (!formGroupValue.country) {
			this.filterSections = this.filterSections.filter(sectionObject => {
				return !sectionObject.key.includes('city');
			});
		}
		console.log(this.filterSections);
		console.log(formGroupValue);
	}

	onSubmit(): void {
		console.log(this.form.value);
	}

	queryFieldChanged(event: any): void {
		console.log(event);
	}
}
