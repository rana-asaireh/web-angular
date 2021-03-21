import { Component, OnInit } from '@angular/core';
import { combineLatest, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DROPDOWN_VALUES_SECTION_TYPES, NOTICE_PERIODS } from '@shared/constants';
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
import { EducationLevelsService } from '../../dropdown-values/education-levels/education-levels.service';
import { UniversitiesService } from '../../dropdown-values/universities/universities.service';
import { StudyMajorsService } from '../../dropdown-values/study-majors/study-majors.service';
import { LanguagesService } from '../../dropdown-values/languages/languages.service';
import { VisaStatusesService } from '../../dropdown-values/visa-status/visa-statuses.service';
import { GendersService } from '../../dropdown-values/genders/genders.service';
import { MaritalStatusesService } from '../../dropdown-values/marital-status/marital-statuses.service';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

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
		private educationLevelsService: EducationLevelsService,
		private universitiesService: UniversitiesService,
		private studyMajorsService: StudyMajorsService,
		private languagesService: LanguagesService,
		private visaStatusesService: VisaStatusesService,
		private gendersService: GendersService,
		private maritalStatusesService: MaritalStatusesService,
	) {}

	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';

	ngOnInit(): void {
		this.loadFiltersData();
	}

	loadFiltersData(): void {
		combineLatest([
			this.getCountriesList().pipe(catchError(error => of(error))),
			this.loadSectors().pipe(catchError(error => of(error))),
			this.loadFunctionalArea().pipe(catchError(error => of(error))),
			this.loadExperienceLevels().pipe(catchError(error => of(error))),
			this.loadHighestEducationList().pipe(catchError(error => of(error))),
			this.loadJobTypes().pipe(catchError(error => of(error))),
			// this.loadUniversitiesList().pipe(catchError(error => of(error))),
			this.loadStudyMajorsList().pipe(catchError(error => of(error))),
			this.loadLanguagesList().pipe(catchError(error => of(error))),
			this.loadVisaStatusesList().pipe(catchError(error => of(error))),
			this.loadGendersList().pipe(catchError(error => of(error))),
			this.loadMaritalStatusesList().pipe(catchError(error => of(error))),
		]).subscribe(
			([
				countriesList,
				sectorsList,
				functionalAreasList,
				experienceLevelsList,
				highestEducationList,
				jobTypesList,
				// universitiesList,
				studyMajorsList,
				languagesList,
				visaStatusesList,
				gendersList,
				maritalStatusList,
			]) => {
				this.filterSections = [
					{
						type: 'custom',
						key: 'location',
						title: this.translate.instant('talent_acquisition.location'),
						children: [
							{
								type: 'subSection',
								key: 'country',
								title: this.translate.instant('talent_acquisition.country'),
								children: this.getSectionChildren(countriesList),
							},
							{
								type: 'subSection',
								key: 'city',
								title: this.translate.instant('talent_acquisition.city'),
								children: [],
							},
						],
					},
					{
						type: 'custom',
						key: 'professionalInformation',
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
								key: 'experienceLevels',
								label: 'talent_acquisition.experience_levels',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.experience_levels',
								options: this.getDropdownOptions(experienceLevelsList),
							}),
							new Dropdown({
								key: 'highestEducation',
								label: 'talent_acquisition.highest_education',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.highest_education',
								options: this.getDropdownOptions(highestEducationList),
							}),
							new Dropdown({
								key: 'jobTypes',
								label: 'talent_acquisition.job_types',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.job_types',
								options: this.getDropdownOptions(jobTypesList),
							}),
							{
								isRange: true,
								min: 0,
								step: 1,
								max: 100000,
								key: 'currentlyMonthlySalary',
								label: 'talent_acquisition.currently_monthly_salary',
							},
							{
								isRange: true,
								min: 0,
								step: 1,
								max: 100000,
								key: 'expectedMonthlySalary',
								label: 'talent_acquisition.expected_monthly_salary',
							},
							new Dropdown({
								key: 'notice_period',
								label: 'talent_acquisition.notice_period',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.notice_period',
								options: NOTICE_PERIODS.slice(),
							}),
						],
					},
					{
						type: 'custom',
						key: 'educationalInformation',
						title: this.translate.instant('talent_acquisition.educational_information'),
						children: [
							new Dropdown({
								key: 'highestEducation',
								label: 'talent_acquisition.highest_education',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.highest_education',
								options: this.getDropdownOptions(highestEducationList),
							}),
							new Dropdown({
								key: 'university',
								label: 'talent_acquisition.graduation_university',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.graduation_university',
								options: [],
							}),
							new Dropdown({
								key: 'studyMajorsList',
								label: 'talent_acquisition.study_majors',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.study_majors',
								options: this.getDropdownOptions(studyMajorsList),
							}),
							new Dropdown({
								key: 'languages',
								label: 'talent_acquisition.languages',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.languages',
								options: this.getDropdownOptions(languagesList),
							}),
						],
					},
					{
						type: 'custom',
						key: 'demographically_information',
						title: this.translate.instant('talent_acquisition.demographically_information'),
						children: [
							new Dropdown({
								key: 'nationalities',
								label: 'talent_acquisition.nationality',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.nationality',
								options: this.getDropdownOptions(countriesList),
							}),
							new Dropdown({
								key: 'visaStatuses',
								label: 'talent_acquisition.visa_status',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.visa_status',
								options: this.getDropdownOptions(visaStatusesList),
							}),
							new Dropdown({
								key: 'gender',
								label: 'talent_acquisition.gender',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.gender',
								options: this.getDropdownOptions(gendersList),
							}),
							new Dropdown({
								key: 'maritalStatuses',
								label: 'talent_acquisition.marital_status',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.gender',
								options: this.getDropdownOptions(maritalStatusList),
							}),
						],
					},
					{
						type: 'custom',
						key: 'personal_information',
						title: this.translate.instant('talent_acquisition.personal_information'),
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
							new TextBox({
								key: 'nationalNumber',
								label: 'talent_acquisition.national_number',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_national_number',
							}),
						],
					},
					{
						type: 'custom',
						key: 'other_information',
						title: this.translate.instant('talent_acquisition.other_information'),
						children: [
							new TextBox({
								key: 'lastActive',
								label: 'talent_acquisition.last_active',
								type: 'number',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_last_active_in_days',
							}),
							new Checkbox({
								key: 'profilePicture',
								label: 'talent_acquisition.profile_picture',
								config: {
									classes: 'w-100',
									hideTopLabel: true,
								},
							}),
							new Checkbox({
								key: 'elevatorPitch',
								label: 'talent_acquisition.elevator_pitch',
								config: {
									classes: 'w-100',
									hideTopLabel: true,
								},
							}),
							new Checkbox({
								key: 'drivingLicense',
								label: 'talent_acquisition.driving_license',
								config: {
									classes: 'w-100',
									hideTopLabel: true,
								},
							}),
						],
					},
				];
			},
		);
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		console.log('sectionFormValue', data.formGroupValue);
		/* const selectedCountries = Object.keys(data.formGroupValue.location.country).filter(
			(key: string) =>
				data.formGroupValue.location.country[key] &&
				!data.formGroupValue.location.country[key].includes('selectAll'),
		); */
		// const years_of_experience_from = data.formGroupValue.

		//  here we need to prepare request object
		// country:604f3a773062873aa777863a
		// years_of_experience_from:6
		// years_of_experience_to:8
		// functional_area:604f3a7a3062873aa777b310
		// sector_experience:604f3a7a3062873aa777b299
		// highest_education:604f3a7a3062873aa777b31d
		// experience_level:604f3a863062873aa7787c65
		// salary_from:1000
		// salary_to:1000
		// expected_salary_from:2000
		// expected_salary_to:4000
		// company_name:bloovo
		// university:604f3a783062873aa7778dc9
		// study_field:604f3a863062873aa7787c6f
		// languages:604f3a7a3062873aa777b256
		// nationality:604f3a773062873aa7778632
		// visa_status:604f3a863062873aa7787cfd
		// gender:604f3a863062873aa7787cfa
		// marital_status:604f3a863062873aa7787c6a
		// name:bader
		// mobile:+97127272772
		// email:hofeyo6064@ichkoch.coM
		// ref_id:2
		// driving_license:true
		// profile_pic:true
		// elevator_pitch:true
		// last_active_in_days:9
		// age_from:20
		// age_to:30
		// job_post:604f40355efbd642bd6ba7e8
		// stage:604f3a873062873aa7787db8
		// term:+97127272772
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
				value: item.job_seeker,
			};
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker,
			};
		});
	}

	loadSectors(term?: string): Observable<SectorsList> {
		return this.sectorsService.getSectorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadFunctionalArea(term?: string): Observable<FunctionalAreasList> {
		return this.functionalAreasService.getFunctionalAreasList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadDepartments(term?: string): Observable<List> {
		return this.departmentsService.getDepartmentsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadJobTypes(term?: string): Observable<List> {
		return this.jobTypesService.getJobTypesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadExperienceLevels(term?: string): Observable<List> {
		return this.experienceLevelsService.getExperienceLevelsList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		) as Observable<List>;
	}

	loadHighestEducationList(term: string = ''): Observable<List> {
		return this.educationLevelsService.getEducationLevelsList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}
	loadUniversitiesList(term: string = ''): Observable<List> {
		return this.universitiesService.geUniversitiesList(
			{ name: term },
			'',
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadStudyMajorsList(term: string = ''): Observable<List> {
		return this.studyMajorsService.getStudyMajorsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadLanguagesList(term: string = ''): Observable<List> {
		return this.languagesService.getLanguagesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadVisaStatusesList(term: string = ''): Observable<List> {
		return this.visaStatusesService.getVisaStatusesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadGendersList(term: string = ''): Observable<List> {
		return this.gendersService.getGendersList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadMaritalStatusesList(term: string = ''): Observable<List> {
		return this.maritalStatusesService.getMaritalStatusesList(
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}
}
