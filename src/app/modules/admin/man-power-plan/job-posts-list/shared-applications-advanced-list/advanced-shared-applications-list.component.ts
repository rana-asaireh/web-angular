import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Applicants } from '@shared/models/applicant';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';
import { Pagination } from '@shared/models/pagination.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { TalentAcquisitionService } from '../../../talent-acquisition/services/talent-acquisition.service';
import { getPaginationInitials } from '@shared/constants/general';
import { LANGUAGE } from '@shared/constants/website-settings';
import { APPLICANT_ACTIONS_KEYS } from '@shared/constants/roles';

@Component({
	selector: 'hyr-advanced-shared-applications-list',
	templateUrl: './advanced-shared-applications-list.component.html',
	styleUrls: ['./advanced-shared-applications-list.component.scss'],
})
export class AdvancedSharedApplicantsComponent implements OnInit {
	applicantsList!: Applicants;
	formGroup: FormGroup = new FormGroup({});
	pagination: Pagination = getPaginationInitials();
	defaultCurrency = '';
	filters: Filters | null = null;
	searchQuery: { page?: number; shared_with_officers?: boolean } = {};
	leftSideFilterFormValue: any = {};
	filterSchema: FilterValueSchema[] = [];
	urlParams: any = {};
	actions = [
		APPLICANT_ACTIONS_KEYS.SHOW_PROFILE,
		APPLICANT_ACTIONS_KEYS.SHOW_JOB_DETAILS,
		APPLICANT_ACTIONS_KEYS.VIEW_DOCUMENTS,
	];
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		private processFilterService: ProcessFiltersService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.getApplicantsList();
		this.getWebsiteSettings();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	getApplicantsList(page: number = 1, params: { lang: string } = { lang: LANGUAGE.EN }): void {
		if (this.currentUserService.getCurrentLanguage() !== LANGUAGE.EN) {
			params.lang = this.currentUserService.getCurrentLanguage();
		}

		this.searchQuery = {
			page: page || 1,
			shared_with_officers: true,
			...params,
		};

		this.talentAcquisitionService.getApplicantsList({ ...this.searchQuery }).subscribe((data: any) => {
			const response = this.processFilterService.parseResponse({ data, page });
			this.filters = response.filters;
			this.applicantsList = response.responseData;
			this.setPagination(this.applicantsList.page, data?.hits?.total?.value, this.applicantsList.limit);
		});
	}

	setPagination(page: number = 1, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(page: any): void {
		this.setPagination(page, this.pagination.collectionSize, this.pagination.pageSize);
		this.getApplicantsList(page, this.urlParams);
	}

	filter(formGroupValue: any): void {
		if (formGroupValue?.isOnLoad) {
			return;
		}
		formGroupValue = formGroupValue?.formValue;
		this.leftSideFilterFormValue = formGroupValue;
		this.filterSchema = [
			{
				name: 'agency',
				control: formGroupValue?.agency,
			},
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
				name: 'matching_score_from',
				control: formGroupValue?.professionalInformation?.matching_score?.from,
				single: true,
			},
			{
				name: 'matching_score_to',
				control: formGroupValue?.professionalInformation?.matching_score?.to,
				single: true,
				limit: formGroupValue?.professionalInformation?.matching_score?.toEqualsMax,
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
			{
				name: 'agency',
				control: formGroupValue?.agency,
			},
			{
				name: 'term',
				control: formGroupValue?.query,
				single: true,
			},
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
		];
		const params = this.processFilterService.processFilters(this.filterSchema);
		this.urlParams = this.processFilterService.processFilters([], true);
		this.getApplicantsList(1, params);
	}

	reset(): void {
		this.processFilterService.resetUrlFilters(this.filterSchema);
		this.getApplicantsList();
	}
}
