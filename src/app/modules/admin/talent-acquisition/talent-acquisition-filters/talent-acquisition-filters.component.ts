import { Component, OnInit } from '@angular/core';
import { combineLatest, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DROPDOWN_VALUES_SECTION_TYPES } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CountriesAndCitiesService } from '../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { FilterAccordionSection } from '@shared/models/filterAccordionSection.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { SectorsList } from '@shared/models/sectors.model';
import { FunctionalAreasList } from '@shared/models/functional-areas.model';
import { List } from '@shared/models/dropdown-values.model';
import { SectorsService } from '../../dropdown-values/sectors/sectors.service';
import { FunctionalAreasService } from '../../dropdown-values/functional-area/functional-areas.service';
import { DepartmentsService } from '../../dropdown-values/departments/departments.service';
import { JobTypesService } from '../../dropdown-values/job-types/job-types.service';
import { ExperienceLevelsService } from '../../dropdown-values/experience-levels/experience-levels.service';

@Component({
	selector: 'hyr-talent-acquisition-filters',
	templateUrl: './talent-acquisition-filters.component.html',
	styleUrls: ['./talent-acquisition-filters.component.scss'],
})
export class TalentAcquisitionFiltersComponent implements OnInit {
	constructor(
		private translate: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
		private talentAcquisitionService: TalentAcquisitionService,
		private sectorsService: SectorsService,
		private functionalAreasService: FunctionalAreasService,
		private departmentsService: DepartmentsService,
		private jobTypesService: JobTypesService,
		private experienceLevelsService: ExperienceLevelsService,
	) {}

	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';

	ngOnInit(): void {
		this.loadFiltersData();
	}

	loadFiltersData(): void {
		combineLatest([
			this.loadSectors().pipe(catchError(error => of(error))),
			this.getCountriesList().pipe(catchError(error => of(error))),
			this.loadFunctionalArea().pipe(catchError(error => of(error))),
			this.loadExperienceLevels().pipe(catchError(error => of(error))),
		]).subscribe(([sectorsList, countriesList, functionalAreasList, experienceLevelsList]) => {
			this.filterSections = [
				{
					type: 'custom',
					key: 'location',
					title: this.translate.instant('talent_acquisition.location'),
					children: [
						{
							type: 'subSection',
							key: 'country',
							title: this.translate.instant('talent_acquisition.location'),
							children: this.getSectionChildren(countriesList),
						},
					],
				},
				{
					type: 'custom',
					key: 'professional_information',
					title: this.translate.instant('talent_acquisition.professional_information'),
					children: [
						new TextBox({
							key: 'companyName',
							label: 'talent_acquisition.company_name',
							value: '',
							config: {
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.enter_company_name',
						}),
						new Dropdown({
							key: 'sectors',
							label: 'talent_acquisition.sectors',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.sectors',
							options: this.getDropdownOptions(sectorsList),
						}),
						new Dropdown({
							key: 'functionalAreas',
							label: 'talent_acquisition.functionalAreas',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.functionalAreas',
							options: this.getDropdownOptions(functionalAreasList),
						}),
						{
							isRange: true,
							min: 0,
							max: 50,
							step: 1,
							key: 'yearsOfExperience',
							label: 'talent_acquisition.years_of_experience',
						},
						new Dropdown({
							key: 'experience_levels',
							label: 'talent_acquisition.experience_levels',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.experience_levels',
							options: this.getDropdownOptions(experienceLevelsList),
						}),
					],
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

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		console.log('section', data.section, 'sectionFormValue', data.formGroupValue);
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
		return this.filterSections.findIndex((filter: FilterAccordionSection) => {
			return filter?.key === key;
		});
	}

	searchUpdated(event: any): void {
		if (event.key === 'country') {
			this.getCountriesList(event?.event?.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex(event.key);
				this.searchTerm = event?.event?.control?.value;
				this.filterSections[filterIndex].children = this.talentAcquisitionService.fillDropDownOption(data.docs);
			});
		}
	}

	dropDownSearched(event: any): void {
		console.log('dropDownSearched', event);
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getDropdownOptions(list: any): any {
		return list.docs.map((item: any, index: number) => {
			return {
				id: index,
				key: item._id,
				value: item.job_post,
			};
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_post,
			};
		});
	}

	loadSectors(term?: string): Observable<SectorsList> {
		return this.sectorsService.getSectorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadFunctionalArea(term?: string): Observable<FunctionalAreasList> {
		return this.functionalAreasService.getFunctionalAreasList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		);
	}

	loadDepartments(term?: string): Observable<List> {
		return this.departmentsService.getDepartmentsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadJobTypes(term?: string): Observable<List> {
		return this.jobTypesService.getJobTypesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
	}

	loadExperienceLevels(term?: string): Observable<List> {
		return this.experienceLevelsService.getExperienceLevelsList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		) as Observable<List>;
	}
}
