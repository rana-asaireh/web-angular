import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { DROPDOWN_VALUES_SECTION_TYPES, NOTICE_PERIODS } from '@shared/constants';
import { List } from '@shared/models/dropdown-values.model';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { FunctionalAreasList } from '@shared/models/functional-areas.model';
import { SectorsList } from '@shared/models/sectors.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { combineLatest, Observable, Subject } from 'rxjs';
import { CountriesAndCitiesService } from '../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { DepartmentsService } from '../../dropdown-values/departments/departments.service';
import { EducationLevelsService } from '../../dropdown-values/education-levels/education-levels.service';
import { ExperienceLevelsService } from '../../dropdown-values/experience-levels/experience-levels.service';
import { FunctionalAreasService } from '../../dropdown-values/functional-area/functional-areas.service';
import { GendersService } from '../../dropdown-values/genders/genders.service';
import { JobTypesService } from '../../dropdown-values/job-types/job-types.service';
import { LanguagesService } from '../../dropdown-values/languages/languages.service';
import { MaritalStatusesService } from '../../dropdown-values/marital-status/marital-statuses.service';
import { SectorsService } from '../../dropdown-values/sectors/sectors.service';
import { StudyMajorsService } from '../../dropdown-values/study-majors/study-majors.service';
import { UniversitiesService } from '../../dropdown-values/universities/universities.service';
import { VisaStatusesService } from '../../dropdown-values/visa-status/visa-statuses.service';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionFiltersServiceService {
	defulatFiltersSubject = new Subject<any>();

	constructor(
		private translate: TranslateService,
		private countriesAndCitiesService: CountriesAndCitiesService,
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
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	getDefaultFilters(): Observable<any> {
		combineLatest([
			this.getCountriesList(),
			this.loadSectors(),
			this.loadFunctionalArea(),
			this.loadExperienceLevels(),
			this.loadHighestEducationList(),
			this.loadJobTypes(),
			// this.loadUniversitiesList(),
			this.loadStudyMajorsList(),
			this.loadLanguagesList(),
			this.loadVisaStatusesList(),
			this.loadGendersList(),
			this.loadMaritalStatusesList(),
			this.websiteSettingsService.getWebsiteSettings(),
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
				websiteSettings,
			]) => {
				const filterSections = [
					{
						type: 'custom',
						key: 'location',
						title: this.translate.instant('talent_acquisition.location'),
						itemLimit: 1000,
						children: [
							{
								type: 'subSection',
								key: 'country',
								title: this.translate.instant('talent_acquisition.country'),
								children: this.getSectionChildren(countriesList),
								showSearchBar: true,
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
							{
								type: 'subSection',
								key: 'sectors',
								title: this.translate.instant('talent_acquisition.sector'),
								children: this.getSectionChildren(sectorsList),
								showSearchBar: true,
							},
							new TextBox({
								key: 'companyName',
								label: 'talent_acquisition.company_name',
								value: '',
								config: {
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.enter_company_name',
							}),
							{
								type: 'subSection',
								key: 'functionalAreas',
								title: this.translate.instant('talent_acquisition.functional_area'),
								children: this.getSectionChildren(functionalAreasList),
								showSearchBar: true,
							},
							{
								isRange: true,
								min: 0,
								max: 50,
								step: 1,
								key: 'yearsOfExperience',
								label: 'talent_acquisition.years_of_experience',
							},
							{
								type: 'subSection',
								key: 'experienceLevels',
								title: this.translate.instant('talent_acquisition.experience_level'),
								children: this.getSectionChildren(experienceLevelsList),
								showSearchBar: true,
							},
							{
								type: 'subSection',
								key: 'jobTypes',
								title: this.translate.instant('talent_acquisition.current_job_type'),
								children: this.getSectionChildren(jobTypesList),
							},
							{
								isRange: true,
								min: 0,
								step: 100,
								max: 50000,
								key: 'currentlyMonthlySalary',
								label:
									this.translate.instant('talent_acquisition.currently_monthly_salary') +
									' (' +
									(websiteSettings as WebsiteSettings).default_currency +
									')',
							},
							{
								isRange: true,
								min: 0,
								step: 100,
								max: 50000,
								key: 'expectedMonthlySalary',
								label:
									this.translate.instant('talent_acquisition.expected_monthly_salary') +
									' (' +
									(websiteSettings as WebsiteSettings).default_currency +
									')',
							},
							{
								type: 'subSection',
								key: 'notice_period',
								title: this.translate.instant('talent_acquisition.notice_period'),
								children: this.getSectionChildren({ docs: NOTICE_PERIODS.slice() }),
							},
						],
					},
					{
						type: 'custom',
						key: 'educationalInformation',
						title: this.translate.instant('talent_acquisition.educational_information'),
						children: [
							{
								type: 'subSection',
								key: 'highestEducation',
								title: this.translate.instant('talent_acquisition.highest_education'),
								children: this.getSectionChildren(highestEducationList),
							},
							/* new Dropdown({
								key: 'university',
								label: 'talent_acquisition.graduation_university',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.graduation_university',
								options: [],
							}), */
							{
								type: 'subSection',
								key: 'studyMajorsList',
								title: this.translate.instant('talent_acquisition.field_of_study'),
								children: this.getSectionChildren(studyMajorsList),
								showSearchBar: true,
							},
							{
								type: 'subSection',
								key: 'languages',
								title: this.translate.instant('talent_acquisition.languages'),
								children: this.getSectionChildren(languagesList),
								showSearchBar: true,
							},
						],
					},
					{
						type: 'custom',
						key: 'demographicallyInformation',
						title: this.translate.instant('talent_acquisition.demographically_information'),
						children: [
							{
								type: 'subSection',
								key: 'nationalities',
								title: this.translate.instant('talent_acquisition.nationality'),
								children: this.getSectionChildren(countriesList),
								showSearchBar: true,
							},
							{
								type: 'subSection',
								key: 'visaStatuses',
								title: this.translate.instant('talent_acquisition.visa_status'),
								children: this.getSectionChildren(visaStatusesList),
								showSearchBar: true,
							},
							{
								type: 'subSection',
								key: 'gender',
								title: this.translate.instant('talent_acquisition.gender'),
								children: this.getSectionChildren(gendersList),
								showSearchBar: true,
							},
							{
								isRange: true,
								min: 0,
								step: 10,
								max: 100,
								key: 'ageRange',
								label: 'talent_acquisition.age',
							},
							{
								type: 'subSection',
								key: 'maritalStatuses',
								title: this.translate.instant('talent_acquisition.marital_status'),
								children: this.getSectionChildren(maritalStatusList),
								showSearchBar: true,
							},
						],
					},
					{
						type: 'custom',
						key: 'personalInformation',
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
						type: 'custom',
						key: 'otherInformation',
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
				this.defulatFiltersSubject.next(filterSections);
			},
		);
		return this.defulatFiltersSubject.asObservable();
	}

	getFilterFacets(filters: Filters, webSiteSettings?: WebsiteSettings): FilterAccordionSection[] {
		return [
			{
				type: 'custom',
				key: 'location',
				title: this.translate.instant('talent_acquisition.location'),
				itemLimit: 1000,
				children: [
					{
						type: 'subSection',
						key: 'country',
						title: this.translate.instant('talent_acquisition.country'),
						children: this.getSectionCheckboxesList(filters.countries, 'country'),
					},
					{
						type: 'subSection',
						key: 'city',
						title: this.translate.instant('talent_acquisition.city'),
						children: this.getSectionCheckboxesList(filters.cities, 'city'),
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
					{
						type: 'subSection',
						key: 'sectors',
						title: this.translate.instant('talent_acquisition.sector'),
						children: this.getSectionCheckboxesList(filters.sectors, 'sector'),
					},
					{
						type: 'subSection',
						key: 'functionalAreas',
						title: this.translate.instant('talent_acquisition.functional_area'),
						children: this.getSectionCheckboxesList(filters.functional_areas, 'functional_area'),
					},
					{
						isRange: true,
						min: 0,
						max: 50,
						step: 1,
						key: 'yearsOfExperience',
						label: 'talent_acquisition.years_of_experience',
					},
					{
						type: 'subSection',
						key: 'experienceLevels',
						title: this.translate.instant('talent_acquisition.experience_level'),
						children: this.getSectionCheckboxesList(filters.experience_levels, 'experience_level'),
					},
					{
						type: 'subSection',
						key: 'jobTypes',
						title: this.translate.instant('talent_acquisition.current_job_type'),
						children: this.getSectionCheckboxesList(filters.current_job_type, 'current_job_type'),
					},
					{
						isRange: true,
						min: 0,
						step: 100,
						max: 50000,
						key: 'currentlyMonthlySalary',
						label:
							this.translate.instant('talent_acquisition.currently_monthly_salary') +
							' (' +
							(webSiteSettings as WebsiteSettings).default_currency +
							')',
					},
					{
						isRange: true,
						min: 0,
						step: 100,
						max: 50000,
						key: 'expectedMonthlySalary',
						label:
							this.translate.instant('talent_acquisition.expected_monthly_salary') +
							' (' +
							(webSiteSettings as WebsiteSettings).default_currency +
							')',
					},
					{
						type: 'subSection',
						key: 'notice_period',
						title: this.translate.instant('talent_acquisition.notice_period'),
						children: this.getSectionCheckboxesList(filters.notice_period, 'notice_period'),
					},
				],
			},
			{
				type: 'custom',
				key: 'educationalInformation',
				title: this.translate.instant('talent_acquisition.educational_information'),
				children: [
					{
						type: 'subSection',
						key: 'highestEducation',
						title: this.translate.instant('talent_acquisition.highest_education'),
						children: this.getSectionCheckboxesList(filters.education, 'highest_education'),
					},
					/* new Dropdown({
                    key: 'university',
                    label: 'talent_acquisition.graduation_university',
                    value: '',
                    config: {
                        isSearchable: true,
                        classes: 'w-100',
                    },
                    placeholder: 'talent_acquisition.graduation_university',
                    options: [],
                }), */
					{
						type: 'subSection',
						key: 'studyMajorsList',
						title: this.translate.instant('talent_acquisition.field_of_study'),
						children: this.getSectionCheckboxesList(filters.fields_of_study, 'field_of_study'),
					},
					{
						type: 'subSection',
						key: 'languages',
						title: this.translate.instant('talent_acquisition.languages'),
						children: this.getSectionCheckboxesList(filters.languages, 'language'),
					},
				],
			},
			{
				type: 'custom',
				key: 'demographicallyInformation',
				title: this.translate.instant('talent_acquisition.demographically_information'),
				children: [
					{
						type: 'subSection',
						key: 'nationalities',
						title: this.translate.instant('talent_acquisition.nationality'),
						children: this.getSectionCheckboxesList(filters.countries, 'country'),
					},
					{
						type: 'subSection',
						key: 'visaStatuses',
						title: this.translate.instant('talent_acquisition.visa_status'),
						children: this.getSectionCheckboxesList(filters.visa_statuses, 'visa_status'),
					},
					{
						type: 'subSection',
						key: 'gender',
						title: this.translate.instant('talent_acquisition.gender'),
						children: this.getSectionCheckboxesList(filters.gender, 'gender'),
					},
					{
						isRange: true,
						min: 0,
						step: 10,
						max: 100,
						key: 'ageRange',
						label: 'talent_acquisition.age',
					},
					{
						type: 'subSection',
						key: 'maritalStatuses',
						title: this.translate.instant('talent_acquisition.marital_status'),
						children: this.getSectionCheckboxesList(filters.marital_statuses, 'marital_status'),
					},
				],
			},
			{
				type: 'custom',
				key: 'personalInformation',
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
				type: 'custom',
				key: 'otherInformation',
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
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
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
		return this.jobTypesService.getJobTypesList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_POST);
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
	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker || item.job_post || item.value,
			};
		});
	}

	getSectionCheckboxesList(list: any, fieldKey: string): any {
		return (
			(list &&
				list.map((item: any) => {
					return {
						id: item._id,
						name: (item[fieldKey]?.job_seeker || item[fieldKey]?.job_post || item._id) + ` (${item.count})`,
					};
				})) ||
			[]
		);
	}
}
