import { TalentAcquisitionFiltersServiceService } from './talent-acquisition-filters-service.service';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FilterAccordionSection, Filters } from '@shared/models/filterAccordionSection.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ProcessFiltersService } from '../candidate-search/candidates-list/process-filters.service';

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

	constructor(
		private websiteSettingsService: WebsiteSettingsService,
		private talentAcquisitionFilterService: TalentAcquisitionFiltersServiceService,
		public processFiltersService: ProcessFiltersService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(webSiteSettings => {
			this.webSiteSettings = webSiteSettings;
			this.filterSubmit(this.formGroup.value, true);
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
			// make a copy of the previous selected filters
			const preFilters = { ...this.formGroup.value };

			this.filterSections = this.talentAcquisitionFilterService.getFilterFacets(
				this.filters,
				this.webSiteSettings || undefined,
			);
			// give some time for left-side-filter to re-render
            this.processFiltersService.patchPreviousFilters(
                this.formGroup,
                preFilters,
                this.filterSections,
                true,
            );
            // setTimeout(() => {
            //     Object.keys(this.formGroup.controls).forEach((item: any) => {
            //         if (item !== 'query') {
            //             this.processFiltersService.patchPreviousFilters(
            //                 this.formGroup.get(item) as FormGroup,
            //                 preFilters,
            //                 this.filterSections?.find(section => section.key === item)
            //                     ?.children as FilterAccordionSection[],
            //                 true,
            //             );
            //         }
            //     });
            // }, 0);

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
		];
		if (this.filterSchema.some((item: any) => this.route.snapshot.queryParams[item.name])) {
			this.filter.emit({
				filterSchema: this.filterSchema,
				isOnLoad,
                formValue: this.formGroup.value
			});
		} else if (!isOnLoad) {
			this.filter.emit({
				filterSchema: this.filterSchema,
				isOnLoad,
                formValue: this.formGroup.value
			});
		}
	}
}
