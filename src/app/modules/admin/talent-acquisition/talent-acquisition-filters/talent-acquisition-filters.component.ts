import { RegistrationFormService } from '../../../job-seeker/registration-form/services/registration-form.service';
import { combineLatest } from 'rxjs';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TranslateService } from '@ngx-translate/core';
import { TalentAcquisitionFiltersServiceService } from './talent-acquisition-filters-service.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { RegistrationForm } from '@shared/models/registration-form.model';
import { ElasticResponse } from '@shared/models/elastic.model';

@Component({
	selector: 'hyr-talent-acquisition-filters',
	templateUrl: './talent-acquisition-filters.component.html',
	styleUrls: ['./talent-acquisition-filters.component.scss'],
})
export class TalentAcquisitionFiltersComponent implements OnInit, OnChanges {
	@Input() hideSearchBar = false;
	@Output() filter: EventEmitter<any> = new EventEmitter();
	@Output() searchReset: EventEmitter<any> = new EventEmitter();
	@Input() filters: Filters | null = null;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() loadDefaultValues = false;
	@Input() reInitFilterCategoryList = false;
	@Input() searchData!: ElasticResponse;
	@Output() queryParamsChanged: EventEmitter<any> = new EventEmitter();
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	webSiteSettings: WebsiteSettings | null = null;
	filterSchema: any[] = [];
	registrationForms!: RegistrationForm[];
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionFilterService: TalentAcquisitionFiltersServiceService,
		public processFiltersService: ProcessFiltersService,
		private activatedRoute: ActivatedRoute,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private registrationFormService: RegistrationFormService,
	) {}

	ngOnInit(): void {
		combineLatest([
			this.websiteSettingsService.websiteSettingsObservable$,
			this.registrationFormService.getRegistrationFormList(),
		]).subscribe(([webSiteSettings, registrationForms]) => {
			this.webSiteSettings = webSiteSettings;
			this.registrationForms = registrationForms;
			this.filterSubmit(this.formGroup.value, true);
		});
	}

	ngOnChanges(simpleChanges: SimpleChanges): void {
		if (this.reInitFilterCategoryList) {
			this.formGroup.reset();
		}
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			if (simpleChanges.filters?.currentValue && this.filters && this.webSiteSettings) {
				this.fillFilterSections();
			}
		});
	}

	queryParamsUpdated(): void {
		console.log(this.activatedRoute.snapshot.queryParams);
		// check if all query params removed
		// const filtersKeys = this.filterSchema.map((filter: any) => {
		//     return filter.name;
		// })
		// if no shared query params between our schema or snapshot params is 0 then will reset
		// const isReset = !this.dynamicFilterService.isThereSharedElements(filtersKeys, Object.keys(this.activatedRoute.snapshot.queryParams)) || Object.keys(this.activatedRoute.snapshot.queryParams).length
		// console.log('isReset', isReset);
		this.queryParamsChanged.emit();
		console.log('this.queryParamsChanged.emit()');
	}

	fillFilterSections(): void {
		if (this.filters) {
			// make a copy of the previous selected filters
			const preFilters = { ...this.formGroup.value };

			this.filterSections = this.talentAcquisitionFilterService.getFilterFacets(
				this.filters,
				this.webSiteSettings || undefined,
				this.registrationForms || undefined,
			);
			// attach selected values to the form
			this.processFiltersService.patchPreviousFilters(this.formGroup, preFilters, this.filterSections, true, {});
		}
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any; selectedCheckboxes: {} }): void {
		this.filterFormSubmitted(data.formGroupValue, data.selectedCheckboxes);
	}

	filterFormSubmitted(formGroupValue: any, selectedCheckboxes = {}): void {
		this.filterSubmit(formGroupValue, false, selectedCheckboxes);
	}

	getFilterItemIndex(key: string): number {
		return this.filterSections.findIndex((filter: FilterAccordionSection) => {
			return filter?.key === key;
		});
	}

	getSectionChildren(list: any): any {
		return list.docs.map((item: any) => {
			return {
				id: item._id,
				name: item.job_seeker || item.job_post || item.value,
			};
		});
	}

	filterSubmit(formGroupValue: any, isOnLoad = false, selectedCheckboxes = {}): void {
		this.filterSchema = [
			{
				name: 'registration_form',
				control: formGroupValue?.registration_form,
			},
			{
				name: 'country',
				control: formGroupValue?.location?.country,
			},
			{
				name: 'city',
				control: formGroupValue?.location?.city,
			},
			{
				name: 'functional_area',
				control: formGroupValue?.professionalInformation?.functionalAreas,
			},
			{
				name: 'sector',
				control: formGroupValue?.professionalInformation?.sectors,
			},
			{
				name: 'highest_education',
				control: formGroupValue?.educationalInformation?.highestEducation,
			},
			{
				name: 'current_job_type',
				control: formGroupValue?.professionalInformation?.jobTypes,
			},
			{
				name: 'experience_level',
				control: formGroupValue?.professionalInformation?.experienceLevels,
			},
			{
				name: 'notice_period',
				control: formGroupValue?.professionalInformation?.notice_period,
			},
			{
				name: 'study_field',
				control: formGroupValue?.educationalInformation?.studyMajorsList,
			},
			{
				name: 'languages',
				control: formGroupValue?.educationalInformation?.languages,
			},
			{
				name: 'nationality',
				control: formGroupValue?.demographicallyInformation?.nationalities,
			},
			{
				name: 'visa_status',
				control: formGroupValue?.demographicallyInformation?.visaStatuses,
			},
			{
				name: 'gender',
				control: formGroupValue?.demographicallyInformation?.gender,
			},
			{
				name: 'marital_status',
				control: formGroupValue?.demographicallyInformation?.maritalStatuses,
			},
			{
				name: 'years_of_experience_from',
				control: formGroupValue?.professionalInformation?.years_of_experience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue?.professionalInformation?.years_of_experience?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.years_of_experience?.toEqualsMax,
			},
			{
				name: 'salary_from',
				control: formGroupValue?.professionalInformation?.salary?.from,
				single: true,
			},
			{
				name: 'salary_to',
				control: formGroupValue?.professionalInformation?.salary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.salary?.toEqualsMax,
			},
			{
				name: 'expected_salary_from',
				control: formGroupValue?.professionalInformation?.expected_salary?.from,
				single: true,
			},
			{
				name: 'expected_salary_to',
				control: formGroupValue?.professionalInformation?.expected_salary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.expected_salary?.toEqualsMax,
			},
			{
				name: 'company_name',
				control: formGroupValue?.professionalInformation?.companyName,
				single: true,
			},
			{
				name: 'university',
				control: formGroupValue?.educationalInformation?.university,
				single: true,
			},
			{
				name: 'age_from',
				control: formGroupValue?.demographicallyInformation?.age?.from,
				single: true,
			},
			{
				name: 'age_to',
				control: formGroupValue?.demographicallyInformation?.age?.to,
				single: true,
				limit: formGroupValue?.demographicallyInformation?.age?.toEqualsMax,
			},
			{
				name: 'name',
				control: formGroupValue?.personalInformation?.name,
				single: true,
			},
			{
				name: 'mobile',
				control: formGroupValue?.personalInformation?.mobileNumber,
				single: true,
			},
			{
				name: 'email',
				control: formGroupValue?.personalInformation?.email,
				single: true,
			},
			{
				name: 'national_id',
				control: formGroupValue?.personalInformation?.nationalNumber,
				single: true,
			},
			{
				name: 'reference_id',
				control: formGroupValue?.personalInformation?.referenceIdNumber,
				single: true,
			},
			{
				name: 'driving_license',
				control: formGroupValue?.otherInformation?.drivingLicense,
				single: true,
			},
			{
				name: 'elevator_pitch',
				control: formGroupValue?.otherInformation?.elevatorPitch,
				single: true,
			},
			{
				name: 'profile_pic',
				control: formGroupValue?.otherInformation?.profilePicture,
				single: true,
			},
			{
				name: 'last_active_in_days',
				control: formGroupValue?.otherInformation?.lastActive,
				single: true,
			},
			{
				name: 'agency',
				control: formGroupValue?.agency,
			},
			...this.talentAcquisitionFilterService.getInternalDatabaseFilterValues(formGroupValue),
		];
		if (this.filterSchema.some((item: any) => this.activatedRoute.snapshot.queryParams[item.name]) || !isOnLoad) {
			this.filter.emit({
				filterSchema: this.filterSchema,
				isOnLoad,
				formValue: this.formGroup.value,
				selectedCheckboxes,
			});
		}
	}
}
