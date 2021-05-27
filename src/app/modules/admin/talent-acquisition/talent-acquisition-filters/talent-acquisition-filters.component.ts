import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { DROPDOWN_VALUES_SECTION_TYPES, NOTICE_PERIODS } from '@shared/constants';
import { TranslateService } from '@ngx-translate/core';
import { CountriesAndCitiesService } from '../../dropdown-values/countries-and-cities/countries-and-cities.service';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	FilterAccordionSectionChild,
	Filters,
} from '@shared/models/filterAccordionSection.model';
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
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { AbstractControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-talent-acquisition-filters',
	templateUrl: './talent-acquisition-filters.component.html',
	styleUrls: ['./talent-acquisition-filters.component.scss'],
})
export class TalentAcquisitionFiltersComponent implements OnInit, OnChanges {
	@Input() hideSearchBar = false;
	webSiteSettings: WebsiteSettings | null = null;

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
	@Output() filter: EventEmitter<any> = new EventEmitter();
	@Input() filters: Filters | null = null;
	formGroup: FormGroup = new FormGroup({});
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';

	ngOnInit(): void {
		// this.loadFiltersData();
		this.websiteSettingsService.getWebsiteSettings().subscribe(webSiteSettings => {
			this.webSiteSettings = webSiteSettings;
			if (this.filters) {
				this.fillFilterSections();
			} else {
				this.setupDefaultFiltersData();
			}
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (simpleChanges.filters?.currentValue && this.filters && this.webSiteSettings) {
			this.fillFilterSections();
		} else {
			this.setupDefaultFiltersData();
		}
	}

	fillFilterSections(): void {
		if (this.filters) {
			// make a copy of teh previous selected filters
			const preFilters = { ...this.formGroup.value };
			this.filterSections = [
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
							children: this.getSectionCheckboxesList(this.filters.countries, 'country'),
						},
						{
							type: 'subSection',
							key: 'city',
							title: this.translate.instant('talent_acquisition.city'),
							children: this.getSectionCheckboxesList(this.filters.cities, 'city'),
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
							label: 'talent_acquisition.sector',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.sector',
							options: this.getFiltersDropdownOptions(this.filters.sectors, 'sector'),
						}),
						new Dropdown({
							key: 'functionalAreas',
							label: 'talent_acquisition.functional_area',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.functional_area',
							options: this.getFiltersDropdownOptions(this.filters.functional_areas, 'functional_area'),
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
							label: 'talent_acquisition.experience_level',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.experience_level',
							options: this.getFiltersDropdownOptions(this.filters.experience_levels, 'experience_level'),
						}),
						new Dropdown({
							key: 'jobTypes',
							label: 'talent_acquisition.current_job_type',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.current_job_type',
							options: this.getFiltersDropdownOptions(this.filters.current_job_type, 'current_job_type'),
						}),
						{
							isRange: true,
							min: 0,
							step: 100,
							max: 50000,
							key: 'currentlyMonthlySalary',
							label:
								this.translate.instant('talent_acquisition.currently_monthly_salary') +
								' (' +
								(this.webSiteSettings as WebsiteSettings).default_currency +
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
								(this.webSiteSettings as WebsiteSettings).default_currency +
								')',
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
							options: this.getFiltersDropdownOptions(this.filters.education, 'highest_education'),
						}),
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
						new Dropdown({
							key: 'studyMajorsList',
							label: 'talent_acquisition.field_of_study',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.field_of_study',
							options: this.getFiltersDropdownOptions(this.filters.fields_of_study, 'field_of_study'),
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
							options: this.getFiltersDropdownOptions(this.filters.languages, 'language'),
						}),
					],
				},
				{
					type: 'custom',
					key: 'demographicallyInformation',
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
							options: this.getFiltersDropdownOptions(this.filters.countries, 'country'),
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
							options: this.getFiltersDropdownOptions(this.filters.visa_statuses, 'visa_status'),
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
							options: this.getFiltersDropdownOptions(this.filters.gender, 'gender'),
						}),
						{
							isRange: true,
							min: 0,
							step: 10,
							max: 100,
							key: 'ageRange',
							label: 'talent_acquisition.age',
						},
						new Dropdown({
							key: 'maritalStatuses',
							label: 'talent_acquisition.marital_status',
							value: '',
							config: {
								isSearchable: true,
								classes: 'w-100',
							},
							placeholder: 'talent_acquisition.marital_status',
							options: this.getFiltersDropdownOptions(this.filters.marital_statuses, 'marital_status'),
						}),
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

			// if any dropdown do not have options, we need to reset its value so we do not have id appear in dropdown box
			this.filterSections.forEach(section => {
				section.children.forEach(child => {
					if (
						this.isDropdown(child) &&
						!(child as Dropdown).options?.length &&
						preFilters[section.key] &&
						preFilters[section.key][(child as Dropdown).key]
					) {
						preFilters[section.key][(child as Dropdown).key] = '';
					}
				});
			});
			// give some time for left-side-filter to re-render
			Promise.resolve().then(() => {
				this.formGroup.patchValue(preFilters);
			});
		}
	}

	isDropdown(child: any): boolean {
		return child instanceof Dropdown;
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filter.emit(formGroupValue);
	}

	getFilterItemIndex(key: string): number {
		return this.filterSections.findIndex((filter: FilterAccordionSection) => {
			return filter?.key === key;
		});
	}

	dropDownSearch(event: any): void {
		let loadOptionsCall: any = null;
		switch (event.event.input.key) {
			case 'sectors':
				loadOptionsCall = this.loadSectors(event.event.data.term);
				break;
			case 'functionalAreas':
				loadOptionsCall = this.loadFunctionalArea(event.event.data.term);
				break;
			case 'experienceLevels':
				loadOptionsCall = this.loadExperienceLevels(event.event.data.term);
				break;
			case 'highestEducation':
				loadOptionsCall = this.loadHighestEducationList(event.event.data.term);
				break;
			case 'jobTypes':
				loadOptionsCall = this.loadJobTypes(event.event.data.term);
				break;
			case 'university':
				loadOptionsCall = this.loadUniversitiesList(event.event.data.term);
				break;
			case 'studyMajorsList':
				loadOptionsCall = this.loadStudyMajorsList(event.event.data.term);
				break;
			case 'languages':
				loadOptionsCall = this.loadLanguagesList(event.event.data.term);
				break;
			case 'visaStatuses':
				loadOptionsCall = this.loadVisaStatusesList(event.event.data.term);
				break;
			case 'gender':
				loadOptionsCall = this.loadGendersList(event.event.data.term);
				break;
			case 'maritalStatuses':
				loadOptionsCall = this.loadMaritalStatusesList(event.event.data.term);
				break;
			case 'nationalities':
				loadOptionsCall = this.getCountriesList(event.event.data.term);
				break;

			default:
				break;
		}
		if (loadOptionsCall) {
			loadOptionsCall.subscribe((options: any) => {
				const dropdown = this.getAccordionSectionChildObject(event.key, event.event.input.key) as Dropdown;
				dropdown.options?.splice(0, dropdown.options.length, ...this.getDropdownOptions(options));
			});
		}
	}

	subSectionSearchChanged($event: {
		key: string;
		subSectionKey?: string;
		event: {
			control?: AbstractControl;
			input?: InputBase<any>;
		};
	}): void {
		if ($event.key === 'location' && $event.subSectionKey === 'country') {
			this.getCountriesList($event?.event.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex($event.key);
				const subSection = this.filterSections[filterIndex].children.find(subSec => {
					return (subSec as FilterAccordionSectionBasicChild).key === $event.subSectionKey;
				});
				if (subSection) {
					(subSection as FilterAccordionSection).children = this.getDropdownOptions(data);
				}
			});
		}
	}

	getCountriesList(query: string = ''): any {
		return this.countriesAndCitiesService.getCountriesList(
			{ name: query },
			DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
		);
	}

	getFiltersDropdownOptions(list: any, fieldKey: string): any {
		return (
			(list &&
				list.map((item: any, index: number) => {
					return {
						id: index.toString(),
						key: item._id,
						value: item[fieldKey].job_seeker + ` (${item.count})`,
					};
				})) ||
			[]
		);
	}
	getSectionCheckboxesList(list: any, fieldKey: string): any {
		return (
			(list &&
				list.map((item: any) => {
					return {
						id: item._id,
						name: item[fieldKey].job_seeker + ` (${item.count})`,
					};
				})) ||
			[]
		);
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
	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker,
			};
		});
	}
	setupDefaultFiltersData(): void {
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
				this.filterSections = [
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
								label: 'talent_acquisition.sector',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.sector',
								options: this.getDropdownOptions(sectorsList),
							}),
							new Dropdown({
								key: 'functionalAreas',
								label: 'talent_acquisition.functional_area',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.functional_area',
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
								label: 'talent_acquisition.experience_level',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.experience_level',
								options: this.getDropdownOptions(experienceLevelsList),
							}),
							new Dropdown({
								key: 'jobTypes',
								label: 'talent_acquisition.current_job_type',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.current_job_type',
								options: this.getDropdownOptions(jobTypesList),
							}),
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
							new Dropdown({
								key: 'studyMajorsList',
								label: 'talent_acquisition.field_of_study',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.field_of_study',
								options: this.getDropdownOptions(studyMajorsList),
							}),
							new Dropdown({
								key: 'languages',
								label: 'talent_acquisition.languages',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
									multiple: true,
								},
								placeholder: 'talent_acquisition.languages',
								options: this.getDropdownOptions(languagesList),
							}),
						],
					},
					{
						type: 'custom',
						key: 'demographicallyInformation',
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
							{
								isRange: true,
								min: 0,
								step: 10,
								max: 100,
								key: 'ageRange',
								label: 'talent_acquisition.age',
							},
							new Dropdown({
								key: 'maritalStatuses',
								label: 'talent_acquisition.marital_status',
								value: '',
								config: {
									isSearchable: true,
									classes: 'w-100',
								},
								placeholder: 'talent_acquisition.marital_status',
								options: this.getDropdownOptions(maritalStatusList),
							}),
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
			},
		);
	}
}
