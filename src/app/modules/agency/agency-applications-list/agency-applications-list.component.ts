import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
// import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { List } from '@shared/models/dropdown-values.model';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	FilterAccordionSectionChild,
} from '@shared/models/filterAccordionSection.model';
import { combineLatest, Observable } from 'rxjs';
import { CountriesAndCitiesService } from '../../admin/dropdown-values/countries-and-cities/countries-and-cities.service';
import { ExperienceLevelsService } from '../../admin/dropdown-values/experience-levels/experience-levels.service';
import { GendersService } from '../../admin/dropdown-values/genders/genders.service';

@Component({
	selector: 'hyr-agency-applications-list',
	templateUrl: './agency-applications-list.component.html',
	styleUrls: ['./agency-applications-list.component.scss'],
})
export class AgencyApplicationsListComponent implements OnInit {
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';

	constructor(
		private location: Location,
		private translateService: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private experienceLevelsService: ExperienceLevelsService,
		private gendersService: GendersService,
	) {}

	ngOnInit(): void {
		this.fillFilterSections();
	}

	goBack(): void {
		this.location.back();
	}

	fillFilterSections(): void {
		combineLatest([this.getCountriesList(), this.loadExperienceLevels(), this.loadGendersList()]).subscribe(
			([countriesList, experienceLevelsList, gendersList]) => {
				this.filterSections = [
					{
						type: 'custom',
						key: 'location',
						title: this.translateService.instant('talent_acquisition.location'),
						itemLimit: 1000,
						children: [
							{
								type: 'subSection',
								key: 'country',
								title: this.translateService.instant('talent_acquisition.country'),
								children: this.getSectionChildren(countriesList),
								showSearchBar: true,
							},
							{
								type: 'subSection',
								key: 'city',
								title: this.translateService.instant('talent_acquisition.city'),
								children: [],
							},
						],
					},
					{
						type: 'custom',
						key: 'personalInformation',
						title: this.translateService.instant('talent_acquisition.personal_information'),
						children: [
							new TextBox({
								key: 'name',
								label: 'talent_acquisition.name',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_name',
							}),
							new PhoneInput({
								key: 'mobileNumber',
								label: 'talent_acquisition.mobile_number',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_mobile_number',
							}),
							new TextBox({
								key: 'email',
								label: 'talent_acquisition.email',
								value: '',
								type: 'email',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_email',
							}),
							new TextBox({
								key: 'referenceIdNumber',
								label: 'talent_acquisition.reference_id_number',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_reference_id_number',
							}),
							// TODO: should we should national_number
							/* new TextBox({
									key: 'nationalNumber',
									label: 'talent_acquisition.national_number',
									value: '',
									config: {
										classes: 'w-100',
									},
									placeholder: 'talent_acquisition.enter_national_number',
								}), */
						],
					},
					{
						type: 'dropdown',
						key: 'experience_level',
						title: this.translateService.instant('job_seeker.experience_level'),
						children: this.getSectionChildren(experienceLevelsList),
					},
					{
						type: 'dropdown',
						key: 'gender',
						title: this.translateService.instant('job_seeker.gender'),
						children: this.getSectionChildren(gendersList),
					},
				];
			},
		);
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker,
			};
		});
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadExperienceLevels(term?: string): Observable<List> {
		return this.experienceLevelsService.getExperienceLevelsList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		) as Observable<List>;
	}

	loadGendersList(term: string = ''): Observable<List> {
		return this.gendersService.getGendersList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	dropDownSearch(event: any): void {
		let loadOptionsCall: any = null;
		if (event.event.input.key === 'experience_level') {
			loadOptionsCall = this.loadExperienceLevels(event.event.data.term);
		} else if (event.event.input.key === 'gender') {
			loadOptionsCall = this.loadGendersList(event.event.data.term);
		}
		if (loadOptionsCall) {
			loadOptionsCall.subscribe((options: any) => {
				console.log(options);
				this.searchTerm = event?.event?.data?.term;
				const filterIndex = this.getFilterItemIndex(event.key);
				this.fillDropDownOption(options.docs).then((list: any) => {
					this.filterSections[filterIndex].children = list;
					this.filterSections.push();
					this.filterSections.slice();
				});
				// const dropdown = this.getAccordionSectionChildObject(event.key, event.event.input.key) as Dropdown;
				// dropdown.options?.splice(0, dropdown.options.length, ...this.getDropdownOptions(options));
			});
		}
	}

	fillDropDownOption(listArray: any): Promise<any> {
		const optionsList: any[] = [];
		return new Promise(resolve => {
			listArray.map((item: any) => {
				optionsList.push({
					id: item._id,
					name: item.job_seeker,
				});
				resolve(optionsList);
			});
		});
	}

	getFilterItemIndex(key: string): number {
		return this.filterSections.findIndex((filter: FilterAccordionSection) => {
			return filter?.key === key;
		});
	}

	getAccordionSectionChildObject(sectionKey: string, inputKey: string): FilterAccordionSectionChild | null {
		const section = this.filterSections.find(sectionObj => {
			return sectionObj.key === sectionKey;
		});
		if (section) {
			return (
				section.children.find(child => {
					return (child as FilterAccordionSectionBasicChild).key === inputKey;
				}) || null
			);
		}
		return null;
	}

	getDropdownOptions(list: any): any {
		if (list.docs) {
			list = list.docs;
		}
		return list.map((item: any, index: number) => {
			return {
				id: index.toString(),
				key: item._id,
				value: item.job_seeker,
			};
		});
	}
}
