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
import { RegistrationFormItemModel } from '@shared/models/registration-form-item.model';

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
	filterSections: FilterAccordionSection[] = [];
	searchTerm = '';
	webSiteSettings: WebsiteSettings | null = null;
	filterSchema: any[] = [];
	registrationForms!: RegistrationFormItemModel[];
	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionFilterService: TalentAcquisitionFiltersServiceService,
		public processFiltersService: ProcessFiltersService,
		private route: ActivatedRoute,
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
		this.translate.getTranslation(this.currentUserService.getCurrentLanguage()).subscribe(() => {
			if (simpleChanges.filters?.currentValue && this.filters && this.webSiteSettings) {
				this.fillFilterSections();
			} else {
				this.setupDefaultFiltersData();
			}
		});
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
			this.processFiltersService.patchPreviousFilters(this.formGroup, preFilters, this.filterSections, true);
		}
	}

	setupDefaultFiltersData(): void {
		if (this.loadDefaultValues) {
			this.talentAcquisitionFilterService.getDefaultFilters().subscribe((value: FilterAccordionSection[]) => {
				this.filterSections = value;
			});
		} else {
			this.filterSections = this.talentAcquisitionFilterService.getFilterFacets({}, undefined);
		}
	}

	filterChanged(data: { section: FilterAccordionSection; formGroupValue: any }): void {
		this.filterFormSubmitted(data.formGroupValue);
	}

	filterFormSubmitted(formGroupValue: any): void {
		this.filterSubmit(formGroupValue);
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

	filterSubmit(formGroupValue: any, isOnLoad = false): void {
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
				control: formGroupValue?.professionalInformation?.yearsOfExperience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue?.professionalInformation?.yearsOfExperience?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.yearsOfExperience?.toEqualsMax,
			},
			{
				name: 'salary_from',
				control: formGroupValue?.professionalInformation?.currentlyMonthlySalary?.from,
				single: true,
			},
			{
				name: 'salary_to',
				control: formGroupValue?.professionalInformation?.currentlyMonthlySalary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.currentlyMonthlySalary?.toEqualsMax,
			},
			{
				name: 'expected_salary_from',
				control: formGroupValue?.professionalInformation?.expectedMonthlySalary?.from,
				single: true,
			},
			{
				name: 'expected_salary_to',
				control: formGroupValue?.professionalInformation?.expectedMonthlySalary?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.expectedMonthlySalary?.toEqualsMax,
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
				control: formGroupValue?.demographicallyInformation?.ageRange?.from,
				single: true,
			},
			{
				name: 'age_to',
				control: formGroupValue?.demographicallyInformation?.ageRange?.to,
				single: true,
				limit: formGroupValue?.demographicallyInformation?.ageRange?.toEqualsMax,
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
			...this.getInternalDatabaseFilterValues(formGroupValue),
		];
		if (this.filterSchema.some((item: any) => this.route.snapshot.queryParams[item.name]) || !isOnLoad) {
			this.filter.emit({
				filterSchema: this.filterSchema,
				isOnLoad,
				formValue: this.formGroup.value,
			});
		}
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
				name: 'current_project',
				control: formGroupValue?.internalDatabase?.current_project,
				single: true,
			},
			{
				name: 'last_project',
				control: formGroupValue?.internalDatabase?.last_project,
				single: true,
			},
			{
				name: 'function',
				control: formGroupValue?.internalDatabase?.function,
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
				name: 'latest_key_talent',
				control: formGroupValue?.internalDatabase?.latest_key_talent,
				single: true,
			},
			{
				name: 'latest_evaluation_rating',
				control: formGroupValue?.internalDatabase?.latest_evaluation_rating,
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
				name: 'recommendation',
				control: formGroupValue?.internalDatabase?.recommendation,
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
