import { JobSeeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, Input, OnInit, Output, EventEmitter, OnChanges } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Tag } from '@shared/models/tag.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { Filters, FilterValueSchema } from '@shared/models/filterAccordionSection.model';

@Component({
	selector: 'hyr-candidates-list',
	templateUrl: './candidates-list.component.html',
	styleUrls: ['./candidates-list.component.scss'],
})
export class CandidatesListComponent implements OnInit, OnChanges {
	@Input() candidates!: JobSeekers | undefined;
	@Input() title = '';
	@Input() hideStatus = false;
	@Input() filters: Filters | null = null;
	@Output() removedFromFolder = new EventEmitter();
	@Output() pageChanged = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();
	@Output() filterSubmitted = new EventEmitter();
	@Output() searchReset = new EventEmitter();

	currency = '';
	params = {};

	constructor(
		private candidateSearchService: CandidateSearchService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}
	ngOnChanges(): void {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.currency = settings.default_currency;
		});
	}

	addTags(event: any, jobseeker: JobSeeker): void {
		const tags = this.concatenateTags(event, jobseeker);
		this.submitTags(tags, jobseeker._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.closeModal();
		});
	}
	concatenateTags($event: any, jobseeker: JobSeeker): Tag[] {
		const tags = $event?.tags?.map((tag: any) => {
			return {
				name: tag.label,
			};
		});

		const oldTags = jobseeker?.tags?.map((tag: Tag) => {
			return {
				name: tag.name,
			};
		});

		const newTags = tags ? [...tags] : [];
		return [...oldTags, ...newTags];
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	filter(formGroupValue: any): void {
		this.params = {};
		const filterSchema = [
			{
				name: 'country',
				control: formGroupValue.location?.country,
			},
			{
				name: 'city',
				control: formGroupValue.location?.city,
			},
			{
				name: 'functional_area',
				control: formGroupValue.professionalInformation?.functionalAreas,
			},
			{
				name: 'sector',
				control: formGroupValue.professionalInformation?.sectors,
			},
			{
				name: 'highest_education',
				control: formGroupValue.educationalInformation?.highestEducation,
			},
			{
				name: 'current_job_type',
				control: formGroupValue.professionalInformation?.jobTypes,
			},
			{
				name: 'experience_level',
				control: formGroupValue.professionalInformation?.experienceLevels,
			},
			{
				name: 'notice_period',
				control: formGroupValue.professionalInformation?.notice_period,
			},
			{
				name: 'study_field',
				control: formGroupValue.educationalInformation?.studyMajorsList,
			},
			{
				name: 'languages',
				control: formGroupValue.educationalInformation?.languages,
			},
			{
				name: 'nationality',
				control: formGroupValue.demographicallyInformation?.nationalities,
			},
			{
				name: 'visa_status',
				control: formGroupValue.demographicallyInformation?.visaStatuses,
			},
			{
				name: 'gender',
				control: formGroupValue.demographicallyInformation?.gender,
			},
			{
				name: 'marital_status',
				control: formGroupValue.demographicallyInformation?.maritalStatuses,
			},
			{
				name: 'years_of_experience_from',
				control: formGroupValue.professionalInformation?.yearsOfExperience?.from,
				single: true,
			},
			{
				name: 'years_of_experience_to',
				control: formGroupValue.professionalInformation?.yearsOfExperience?.to,
				single: true,
				limit: formGroupValue.professionalInformation.yearsOfExperience?.toEqualsMax,
			},
			{
				name: 'salary_from',
				control: formGroupValue.professionalInformation?.currentlyMonthlySalary?.from,
				single: true,
			},
			{
				name: 'salary_to',
				control: formGroupValue.professionalInformation?.currentlyMonthlySalary?.to,
				single: true,
				limit: formGroupValue.professionalInformation.currentlyMonthlySalary?.toEqualsMax,
			},
			{
				name: 'expected_salary_from',
				control: formGroupValue.professionalInformation?.expectedMonthlySalary?.from,
				single: true,
			},
			{
				name: 'expected_salary_to',
				control: formGroupValue.professionalInformation?.expectedMonthlySalary?.to,
				single: true,
				limit: formGroupValue.professionalInformation.expectedMonthlySalary?.toEqualsMax,
			},
			{
				name: 'company_name',
				control: formGroupValue.professionalInformation?.companyName,
				single: true,
			},
			{
				name: 'university',
				control: formGroupValue.educationalInformation?.university,
				single: true,
			},
			{
				name: 'age_from',
				control: formGroupValue.demographicallyInformation?.ageRange?.from,
				single: true,
			},
			{
				name: 'age_to',
				control: formGroupValue.demographicallyInformation?.ageRange?.to,
				single: true,
				limit: formGroupValue.demographicallyInformation.ageRange.toEqualsMax,
			},
			{
				name: 'name',
				control: formGroupValue.personalInformation?.name,
				single: true,
			},
			{
				name: 'mobile',
				control: formGroupValue.personalInformation?.mobileNumber,
				single: true,
			},
			{
				name: 'email',
				control: formGroupValue.personalInformation?.email,
				single: true,
			},
			{
				name: 'national_id',
				control: formGroupValue.personalInformation?.nationalNumber,
				single: true,
			},
			{
				name: 'reference_id',
				control: formGroupValue.personalInformation?.referenceIdNumber,
				single: true,
			},
			{
				name: 'driving_license',
				control: formGroupValue.otherInformation?.drivingLicense,
				single: true,
			},
			{
				name: 'elevator_pitch',
				control: formGroupValue.otherInformation?.elevatorPitch,
				single: true,
			},
			{
				name: 'profile_pic',
				control: formGroupValue.otherInformation?.profilePicture,
				single: true,
			},
			{
				name: 'last_active_in_days',
				control: formGroupValue.otherInformation?.lastActive,
				single: true,
			},
		];

		this.processFilters(filterSchema);

		this.filterSubmitted.emit(this.params);
	}

	processFilters(schema: FilterValueSchema[]): void {
		schema.forEach((item: FilterValueSchema) => {
			this.setupFilterValue(item.control, item.name, item.single, item.limit);
		});
	}

	setupFilterValue(control: any, controlKey: string, single = false, limit = false): void {
		if (single) {
			if (control && !limit) {
				this.params[controlKey] = control;
			}
		} else {
			const controlValues = Object.keys(control).filter(
				(key: string) => control[key] && !key.includes('selectAll') && !key.includes('searchInput'),
			);
			if (controlValues?.length) {
				this.params[controlKey] = controlValues;
			}
		}
	}
}
