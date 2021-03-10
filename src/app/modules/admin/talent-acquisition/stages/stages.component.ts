import { Component, OnInit } from '@angular/core';
import { Stage } from '@shared/models/stage';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { combineLatest, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CountriesAndCitiesService } from '../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { Filter } from '@shared/models/filter';
import { FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-stages',
	templateUrl: './stages.component.html',
	styleUrls: ['./stages.component.scss'],
})
export class StagesComponent implements OnInit {
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private translate: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
	) {}

	stagesList: Stage[] = [];
	filterSections: Filter[] = [];
	searchTerm = '';
	formGroup: FormGroup = new FormGroup({});

	ngOnInit(): void {
		this.getStagesList();
		this.loadFiltersData();
	}

	getStagesList(): void {
		this.talentAcquisitionService.getStagesList().subscribe((data: Stage[]) => {
			this.stagesList = data;
		});
	}

	loadFiltersData(): void {
		combineLatest([this.getCountriesList().pipe(catchError(error => of(error)))]).subscribe(([countriesList]) => {
			this.filterSections = [
				{
					type: 'accordion',
					key: 'location',
					title: this.translate.instant('talent_acquisition.location'),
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
		if (event.key === 'country') {
			this.getCountriesList(event?.event?.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.talentAcquisitionService.fillDropDownOption(data.docs).then((list: any) => {
					this.searchTerm = event?.event?.control?.value;
					this.filterSections[filterIndex].children = list;
				});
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

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}
}
