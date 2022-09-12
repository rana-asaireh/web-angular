import { RegistrationForm } from './../../../../shared/models/registration-form.model';
import { RegistrationFormService } from '../../../job-seeker/registration-form/services/registration-form.service';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { List } from '@shared/models/dropdown-values.model';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { combineLatest, Observable, Subject } from 'rxjs';
import { DepartmentsService } from '../../dropdown-values/departments/departments.service';
import { UniversitiesService } from '../../dropdown-values/universities/universities.service';
import { ListService } from '../../dropdown-values/list/list.service';
import { apiPaths } from '@shared/api-paths';
import { UniversitiesList } from '@shared/models/universities.model';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, map, switchMap } from 'rxjs/operators';
import { CandidateSearchService } from '../candidate-search/services/candidate-search.service';
import { AgencyService } from 'src/app/modules/agency/services/agency.service';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, GRADES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DEBOUNCE_TIME, HIDDEN_FIELDS } from '@shared/constants/general';

@Injectable({
	providedIn: 'root',
})
export class TalentAcquisitionFiltersServiceService {
	defulatFiltersSubject = new Subject<any>();
	hasMultipleRegestrationForms = false;
	constructor(
		private translate: TranslateService,
		private departmentsService: DepartmentsService,
		private listService: ListService,
		private universitiesService: UniversitiesService,
		private websiteSettingsService: WebsiteSettingsService,
		private router: Router,
		private registrationFormService: RegistrationFormService,
		private candidateSearchService: CandidateSearchService,
		private agencyService: AgencyService,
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
			this.registrationFormService.getRegistrationFormList(),
			this.loadAgencies(),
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
				registrationForms,
				agencies,
			]: any[]) => {
				this.hasMultipleRegestrationForms = (registrationForms as any[])?.length > 1 ? true : false;
				const filterSections: FilterAccordionSection[] = [
					{
						type: 'custom',
						key: 'location',
						title: this.translate.instant('talent_acquisition.location'),
						itemLimit: 4000,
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
								key: 'years_of_experience',
								label: 'talent_acquisition.years_of_experience',
							},
							{
								type: 'subSection',
								key: 'experienceLevels',
								title: this.translate.instant('talent_acquisition.experience_level'),
								children: this.getSectionChildren(experienceLevelsList),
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
								key: 'salary',
								label:
									this.translate.instant('talent_acquisition.currently_monthly_salary') +
									' (' +
									(websiteSettings as WebsiteSettings)?.default_currency +
									')',
							},
							{
								isRange: true,
								min: 0,
								step: 100,
								max: 50000,
								key: 'expected_salary',
								label:
									this.translate.instant('talent_acquisition.expected_monthly_salary') +
									' (' +
									(websiteSettings as WebsiteSettings)?.default_currency +
									')',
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
								skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.NATIONALITY),
							},
							{
								type: 'subSection',
								key: 'visaStatuses',
								title: this.translate.instant('talent_acquisition.visa_status'),
								children: this.getSectionChildren(visaStatusesList),
							},
							{
								type: 'subSection',
								key: 'gender',
								title: this.translate.instant('talent_acquisition.gender'),
								children: this.getSectionChildren(gendersList),
								skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.GENDER),
							},
							{
								isRange: true,
								min: 0,
								step: 10,
								max: 100,
								key: 'age',
								label: 'talent_acquisition.age',
								skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.AGE),
							},
							{
								type: 'subSection',
								key: 'maritalStatuses',
								title: this.translate.instant('talent_acquisition.marital_status'),
								children: this.getSectionChildren(maritalStatusList),
								skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.MARITAL_STATUS),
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
									autoHideDialCode: true,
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
									filterStyle: true,
								},
							}),
							new Checkbox({
								key: 'elevatorPitch',
								label: 'talent_acquisition.elevator_pitch',
								config: {
									classes: 'w-100',
									hideTopLabel: true,
									filterStyle: true,
								},
							}),
							new Checkbox({
								key: 'drivingLicense',
								label: 'talent_acquisition.driving_license',
								config: {
									classes: 'w-100',
									hideTopLabel: true,
									filterStyle: true,
								},
							}),
						],
					},
					{
						type: 'accordion',
						key: 'agency',
						hideSearchBar: true,
						title: this.translate.instant('job_seeker.agency'),
						children: this.getSectionChildren(agencies),
					},
					...this.getInternalDatabaseFilters(websiteSettings as WebsiteSettings),
				];
				if (this.hasMultipleRegestrationForms) {
					filterSections.unshift({
						type: 'accordion',
						key: 'registration_form',
						title: this.translate.instant('job_seeker.registration_form'),
						children: this.getSectionChildren({ docs: registrationForms }),
						hideSearchBar: true,
					});
				}
				this.defulatFiltersSubject.next(filterSections);
			},
		);
		return this.defulatFiltersSubject.asObservable();
	}

	getFilterFacets(
		filters: Filters,
		webSiteSettings?: WebsiteSettings,
		registrationForms?: RegistrationForm[],
	): FilterAccordionSection[] {
		const facets: FilterAccordionSection[] = [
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
						isRange: true,
						min: 0,
						max: 100,
						step: 1,
						key: 'matching_score',
						label: 'talent_acquisition.matching_score',
					},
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
						key: 'years_of_experience',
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
						key: 'salary',
						label:
							this.translate.instant('talent_acquisition.currently_monthly_salary') +
							' (' +
							(webSiteSettings as WebsiteSettings)?.default_currency +
							')',
					},
					{
						isRange: true,
						min: 0,
						step: 100,
						max: 50000,
						key: 'expected_salary',
						label:
							this.translate.instant('talent_acquisition.expected_monthly_salary') +
							' (' +
							(webSiteSettings as WebsiteSettings)?.default_currency +
							')',
					},
					{
						type: 'subSection',
						key: 'notice_period',
						title: this.translate.instant('talent_acquisition.notice_period'),
						children: this.getSectionCheckboxesList(filters.notice_period, 'notice_period'),
					},
				].filter((items: any) => {
					// hide matching score in candidate search
					return (
						(this.router.url.includes('candidate-search') && items.key !== 'matching_score') ||
						this.router.url.includes('application')
					);
				}),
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
					new Radio({
						key: 'grading_system',
						label: 'talent_acquisition.grading_system',
						config: {
							values: GRADES.map(grade => {
								return {
									label: grade + '',
									value: grade + '',
								};
							}),
						},
					}),
					new TextBox({
						key: 'education_grade_from',
						label: 'talent_acquisition.grade',
						placeholder: 'others.from',
						type: 'number',
					}),
					new TextBox({
						key: 'education_grade_to',
						label: '',
						placeholder: 'others.to',
						type: 'number',
						config: {
							hideTopLabel: true,
						},
					}),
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
						children: this.getSectionCheckboxesList(filters.nationalities, 'country'),
						skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.NATIONALITY),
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
						skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.GENDER),
					},
					{
						isRange: true,
						min: 0,
						step: 10,
						max: 100,
						key: 'age',
						label: 'talent_acquisition.age',
						skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.AGE),
					},
					{
						type: 'subSection',
						key: 'maritalStatuses',
						title: this.translate.instant('talent_acquisition.marital_status'),
						children: this.getSectionCheckboxesList(filters.marital_statuses, 'marital_status'),
						skip: this.websiteSettingsService.isHiddenField(HIDDEN_FIELDS.MARITAL_STATUS),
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
							autoHideDialCode: true,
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
							filterStyle: true,
						},
					}),
					new Checkbox({
						key: 'elevatorPitch',
						label: 'talent_acquisition.elevator_pitch',
						config: {
							classes: 'w-100',
							hideTopLabel: true,
							filterStyle: true,
						},
					}),
					new Checkbox({
						key: 'drivingLicense',
						label: 'talent_acquisition.driving_license',
						config: {
							classes: 'w-100',
							hideTopLabel: true,
							filterStyle: true,
						},
					}),
				],
			},
			...this.getInternalDatabaseFilters(webSiteSettings),
			{
				type: 'accordion',
				key: 'agency',
				hideSearchBar: true,
				title: this.translate.instant('job_seeker.agencies'),
				children: this.getSectionCheckboxesList(filters.agency, 'agency'),
			},
		];
		if (registrationForms && registrationForms?.length > 1) {
			facets.unshift({
				type: 'accordion',
				key: 'registration_form',
				hideSearchBar: true,
				title: this.translate.instant('job_seeker.registration_form'),
				children: this.getSectionCheckboxesList(filters.registration_form, 'registration_form'),
			});
		}
		return facets;
	}

	getInternalDatabaseFilters(webSiteSettings?: WebsiteSettings): FilterAccordionSection[] {
		if (
			!webSiteSettings?.internal_database ||
			(!this.router.url.includes('talent-acquisition/application') &&
				!this.router.url.includes('candidate-search'))
		) {
			return [
				{
					type: 'custom',
					key: 'status',
					title: this.translate.instant('talent_acquisition.status'),
					children: [
						new Checkbox({
							key: 'active_complete',
							label: 'talent_acquisition.active_complete',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'active_incomplete',
							label: 'talent_acquisition.active_incomplete',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'inactive',
							label: 'talent_acquisition.inactive',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
					],
				},
			];
		}

		let sections: FilterAccordionSection[] = [];

		if (this.router.url.includes('talent-acquisition/application')) {
			sections = [
				{
					type: 'custom',
					key: 'status',
					title: this.translate.instant('talent_acquisition.status'),
					children: [
						new Checkbox({
							key: 'active_complete',
							label: 'talent_acquisition.active_complete',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'active_incomplete',
							label: 'talent_acquisition.active_incomplete',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'inactive',
							label: 'talent_acquisition.inactive',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'from_internal_database',
							label: 'talent_acquisition.internal_database',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
					],
				},
			];
		} else {
			sections = [
				{
					type: 'custom',
					key: 'status',
					title: this.translate.instant('talent_acquisition.status'),
					children: [
						new Checkbox({
							key: 'active_complete',
							label: 'talent_acquisition.active_complete',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'active_incomplete',
							label: 'talent_acquisition.active_incomplete',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'inactive',
							label: 'talent_acquisition.inactive',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
						new Checkbox({
							key: 'from_internal_database',
							label: 'talent_acquisition.internal_database',
							config: {
								classes: 'w-100',
								hideTopLabel: true,
								filterStyle: true,
							},
						}),
					],
				},
				{
					type: 'custom',
					key: 'internalDatabase',
					title: this.translate.instant('talent_acquisition.internal_database'),
					children: [
						new TextBox({
							key: 'project_name',
							label: 'candidate_search.current_project',
							config: {
								classes: 'w-100',
								typeAheadOperatorFunction: (text$: Observable<string>) =>
									text$.pipe(
										debounceTime(DEBOUNCE_TIME),
										distinctUntilChanged(),
										switchMap(term => {
											return this.candidateSearchService
												.getSuggestions(term, 'project_name')
												.pipe(
													map(data => {
														return data.map(option => option.key);
													}),
												);
										}),
									),
							},
						}),
						new TextBox({
							key: 'position',
							label: 'candidate_search.position',
							config: {
								classes: 'w-100',
								typeAheadOperatorFunction: (text$: Observable<string>) =>
									text$.pipe(
										debounceTime(DEBOUNCE_TIME),
										distinctUntilChanged(),
										switchMap(term => {
											return this.candidateSearchService.getSuggestions(term, 'position').pipe(
												map(data => {
													return data.map(option => option.key);
												}),
											);
										}),
									),
							},
						}),
						new TextBox({
							key: 'grade',
							label: 'candidate_search.grade',
							config: {
								classes: 'w-100',
								typeAheadOperatorFunction: (text$: Observable<string>) =>
									text$.pipe(
										debounceTime(DEBOUNCE_TIME),
										distinctUntilChanged(),
										switchMap(term => {
											return this.candidateSearchService.getSuggestions(term, 'last_grade').pipe(
												map(data => {
													return data.map(option => option.key);
												}),
											);
										}),
									),
							},
						}),
						{
							key: 'key_talent',
							isDynamicInput: true,
							dynamicInput: {
								key: 'key_talent',
								placeholder: '',
								label: 'candidate_search.latest_key_talent',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.KEY_TALENT,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
								validations: {
									exists: false,
								},
								options: [],
							},
						},
						{
							key: 'performance_result',
							isDynamicInput: true,
							dynamicInput: {
								key: 'performance_result',
								placeholder: '',
								label: 'candidate_search.latest_evaluation_rating',
								type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
								dropdown_values_key: DROPDOWN_VALUES.PERFORMANCE_RESULT,
								dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
								validations: {
									exists: false,
								},
								options: [],
							},
						},
						{
							isRange: true,
							min: 0,
							max: 50000,
							step: 1,
							key: 'base_salary',
							label: 'candidate_search.base_salary',
						},
						{
							key: 'recommended',
							isDynamicInput: true,
							classes: 'mt-2',
							dynamicInput: {
								key: 'recommended',
								placeholder: '',
								label: 'candidate_search.recommendation',
								type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
								validations: {
									exists: false,
								},
								options: [
									{
										_id: '1',
										option: 'yes',
										label: 'others.yes',
									},
									{
										_id: '2',
										option: 'no',
										label: 'others.no',
									},
								],
								config: {
									radioListClasses: 'flex-row mt-2',
								},
							},
						},
						{
							key: 'demob_date',
							isDateRange: true,
							title: this.translate.instant('candidate_search.demob_date'),
						},
					],
				},
			];
		}

		if (webSiteSettings.performance_measurement_enabled) {
			const internalDatabaseSection = sections.find(section => section.key === 'internalDatabase');
			const performanceFilter = [
				new TextBox({
					key: 'performance_measurement_from',
					label: 'internal_database.performance_measurement',
					placeholder: 'others.from',
					type: 'number',
					validation: {
						min: 0,
						max: 100,
					},
				}),
				new TextBox({
					key: 'performance_measurement_to',
					label: '',
					placeholder: 'others.to',
					type: 'number',
					config: {
						hideTopLabel: true,
					},
					validation: {
						min: 0,
						max: 100,
					},
				}),
			];
			if (internalDatabaseSection) {
				internalDatabaseSection.children.push(...performanceFilter);
			} else {
				sections.push({
					type: 'custom',
					key: 'internalDatabase',
					title: this.translate.instant('talent_acquisition.internal_database'),
					children: performanceFilter,
				});
			}
		}

		return sections;
	}

	getCountriesList(query: string = ''): any {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.countries,
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadSectors(term?: string): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.sectors,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadFunctionalArea(term?: string): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.functionalAreas,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadDepartments(term?: string): Observable<List> {
		return this.departmentsService.getDepartmentsList({ name: term }, DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER);
	}

	loadJobTypes(term?: string): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.jobTypes,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		);
	}

	loadExperienceLevels(term?: string): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.experienceLevels,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		) as Observable<List>;
	}

	loadHighestEducationList(term: string = ''): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.educationLevels,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadUniversitiesList(term: string = ''): Observable<UniversitiesList> {
		return this.universitiesService.geUniversitiesList(
			{ name: term },
			'',
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadStudyMajorsList(term: string = ''): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.studyMajors,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadLanguagesList(term: string = ''): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.languages,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadVisaStatusesList(term: string = ''): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.visaStatuses,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadGendersList(term: string = ''): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.genders,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	loadMaritalStatusesList(term: string = ''): Observable<List> {
		return this.listService.getList(
			apiPaths.admin.dropdownValues.maritalStatuses,
			{ name: term },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}
	loadAgencies(term: string = ''): Observable<List> {
		return this.agencyService.getAgenciesList({ name: term });
	}
	getSectionChildren(list: any, prefix?: string): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id || item.value,
				name:
					item.job_seeker ||
					item.job_post ||
					item.value ||
					item.name ||
					item[prefix || '']?.job_seeker ||
					item[prefix || '']?.job_post,
			};
		});
	}

	getSectionCheckboxesList(list: any, fieldKey: string): any {
		return (
			(list &&
				list.map((item: any) => {
					return {
						id: item._id,
						name:
							(item.value?.job_seeker ||
								item[fieldKey]?.job_seeker ||
								item[fieldKey]?.job_post ||
								item.value ||
								item._id) + ` <span class="text-primary">(${item.count})</span>`,
					};
				})) ||
			[]
		);
	}

	getInternalDatabaseFilterValues(formGroupValue: any): any[] {
		return [
			{
				name: 'active_complete',
				control: formGroupValue?.status?.active_complete,
				single: true,
			},
			{
				name: 'active_incomplete',
				control: formGroupValue?.status?.active_incomplete,
				single: true,
			},
			{
				name: 'inactive',
				control: formGroupValue?.status?.inactive,
				single: true,
			},
			{
				name: 'from_internal_database',
				control: formGroupValue?.status?.from_internal_database,
				single: true,
			},
			{
				name: 'project_name',
				control: formGroupValue?.internalDatabase?.project_name,
				single: true,
			},
			{
				name: 'position',
				control: formGroupValue?.internalDatabase?.position,
				single: true,
			},
			{
				name: 'grade',
				control: formGroupValue?.internalDatabase?.grade,
				single: true,
			},
			{
				name: 'performance_measurement_from',
				control: formGroupValue?.internalDatabase?.performance_measurement_from,
				single: true,
			},
			{
				name: 'performance_measurement_to',
				control: formGroupValue?.internalDatabase?.performance_measurement_to,
				single: true,
			},
			{
				name: 'key_talent',
				control: formGroupValue?.internalDatabase?.key_talent,
				single: true,
			},
			{
				name: 'performance_result',
				control: formGroupValue?.internalDatabase?.performance_result,
				single: true,
			},
			{
				name: 'base_salary_from',
				control: formGroupValue?.internalDatabase?.base_salary?.from,
				single: true,
			},
			{
				name: 'base_salary_to',
				control: formGroupValue?.internalDatabase?.base_salary?.to,
				single: true,
				limit: formGroupValue?.internalDatabase?.base_salary?.toEqualsMax,
			},
			{
				name: 'recommended',
				control: formGroupValue?.internalDatabase?.recommended,
				single: true,
			},
			{
				name: 'demob_date_from',
				control: formGroupValue?.internalDatabase?.demob_date?.from,
				isDate: true,
				single: true,
			},
			{
				name: 'demob_date_to',
				control: formGroupValue?.internalDatabase?.demob_date?.to,
				isDate: true,
				single: true,
			},
		];
	}
}
