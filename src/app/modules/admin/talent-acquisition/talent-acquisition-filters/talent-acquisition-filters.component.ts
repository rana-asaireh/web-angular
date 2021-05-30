import { TalentAcquisitionFiltersServiceService } from './talent-acquisition-filters-service.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import {
	FilterAccordionSection,
	FilterAccordionSectionBasicChild,
	Filters,
} from '@shared/models/filterAccordionSection.model';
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
		private websiteSettingsService: WebsiteSettingsService,
		private talentAquisitionFilterService: TalentAcquisitionFiltersServiceService,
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
						{
							type: 'subSection',
							key: 'sectors',
							title: this.translate.instant('talent_acquisition.sector'),
							children: this.getSectionCheckboxesList(this.filters.sectors, 'sector'),
						},
						{
							type: 'subSection',
							key: 'functionalAreas',
							title: this.translate.instant('talent_acquisition.functional_area'),
							children: this.getSectionCheckboxesList(this.filters.functional_areas, 'functional_area'),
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
							children: this.getSectionCheckboxesList(this.filters.experience_levels, 'experience_level'),
						},
						{
							type: 'subSection',
							key: 'jobTypes',
							title: this.translate.instant('talent_acquisition.current_job_type'),
							children: this.getSectionCheckboxesList(this.filters.current_job_type, 'current_job_type'),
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
						{
							type: 'subSection',
							key: 'notice_period',
							title: this.translate.instant('talent_acquisition.notice_period'),
							children: this.getSectionCheckboxesList(this.filters.notice_period, 'notice_period'),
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
							children: this.getSectionCheckboxesList(this.filters.education, 'highest_education'),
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
							children: this.getSectionCheckboxesList(this.filters.fields_of_study, 'field_of_study'),
						},
						{
							type: 'subSection',
							key: 'languages',
							title: this.translate.instant('talent_acquisition.languages'),
							children: this.getSectionCheckboxesList(this.filters.languages, 'language'),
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
							children: this.getSectionCheckboxesList(this.filters.countries, 'country'),
						},
						{
							type: 'subSection',
							key: 'visaStatuses',
							title: this.translate.instant('talent_acquisition.visa_status'),
							children: this.getSectionCheckboxesList(this.filters.visa_statuses, 'visa_status'),
						},
						{
							type: 'subSection',
							key: 'gender',
							title: this.translate.instant('talent_acquisition.gender'),
							children: this.getSectionCheckboxesList(this.filters.gender, 'gender'),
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
							children: this.getSectionCheckboxesList(this.filters.marital_statuses, 'marital_status'),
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

			// give some time for left-side-filter to re-render
			Promise.resolve().then(() => {
				this.formGroup.patchValue(preFilters);
			});
		}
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

	subSectionSearchChanged($event: {
		key: string;
		subSectionKey?: string;
		event: {
			control?: AbstractControl;
			input?: InputBase<any>;
		};
	}): void {
		if ($event.key === 'location' && $event.subSectionKey === 'country') {
			this.talentAquisitionFilterService.getCountriesList($event?.event.control?.value).subscribe((data: any) => {
				const filterIndex = this.getFilterItemIndex($event.key);
				const subSection = this.filterSections[filterIndex].children.find(subSec => {
					return (subSec as FilterAccordionSectionBasicChild).key === $event.subSectionKey;
				});
				if (subSection) {
					(subSection as FilterAccordionSection).children = this.getSectionChildren(data);
				}
			});
			this.filterSections = [...this.filterSections];
		}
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

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker || item.job_post || item.value,
			};
		});
	}

	setupDefaultFiltersData(): void {
		this.talentAquisitionFilterService.getDefaultFilters().subscribe((value: FilterAccordionSection[]) => {
			this.filterSections = value;
		});
	}
}
