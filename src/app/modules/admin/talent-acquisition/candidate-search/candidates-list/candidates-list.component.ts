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
import { Filters } from '@shared/models/filterAccordionSection.model';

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

	// TODO: enhance filters form keys
	filter(formGroupValue: any): void {
		let params = {};
		params = this.filterDropDownValue(formGroupValue.location?.country, 'country', params);
		params = this.filterDropDownValue(formGroupValue.location?.city, 'city', params);
		params = this.filterDropDownValue(
			formGroupValue.professionalInformation?.functionalAreas,
			'functional_area',
			params,
		);
		params = this.filterDropDownValue(formGroupValue.professionalInformation?.sectors, 'sector', params);
		params = this.filterDropDownValue(
			formGroupValue.educationalInformation?.highestEducation,
			'highest_education',
			params,
		);
		params = this.filterDropDownValue(formGroupValue.professionalInformation?.jobTypes, 'current_job_type', params);
		params = this.filterDropDownValue(
			formGroupValue.professionalInformation?.experienceLevels,
			'experience_level',
			params,
		);
		params = this.filterDropDownValue(
			formGroupValue.professionalInformation?.notice_period,
			'notice_period',
			params,
		);
		params = this.filterDropDownValue(
			formGroupValue.educationalInformation?.studyMajorsList,
			'study_field',
			params,
		);
		params = this.filterDropDownValue(formGroupValue.educationalInformation?.languages, 'languages', params);
		params = this.filterDropDownValue(
			formGroupValue.demographicallyInformation?.nationalities,
			'nationality',
			params,
		);
		params = this.filterDropDownValue(
			formGroupValue.demographicallyInformation?.visaStatuses,
			'visa_status',
			params,
		);
		params = this.filterDropDownValue(formGroupValue.demographicallyInformation?.gender, 'gender', params);
		params = this.filterDropDownValue(
			formGroupValue.demographicallyInformation?.maritalStatuses,
			'marital_status',
			params,
		);

		const yearsOfExperienceFrom = formGroupValue.professionalInformation?.yearsOfExperience?.from;
		if (yearsOfExperienceFrom) {
			params = {
				...params,
				years_of_experience_from: yearsOfExperienceFrom,
			};
		}

		const yearsOfExperienceTo = formGroupValue.professionalInformation?.yearsOfExperience?.to;
		if (yearsOfExperienceTo && !formGroupValue.professionalInformation.yearsOfExperience?.toEqualsMax) {
			params = {
				...params,
				years_of_experience_to: yearsOfExperienceTo,
			};
		}

		const salaryFrom = formGroupValue.professionalInformation?.currentlyMonthlySalary?.from;
		if (salaryFrom) {
			params = {
				...params,
				salary_from: salaryFrom,
			};
		}

		const salaryTo = formGroupValue.professionalInformation?.currentlyMonthlySalary?.to;
		if (salaryTo && !formGroupValue.professionalInformation.currentlyMonthlySalary?.toEqualsMax) {
			params = {
				...params,
				salary_to: salaryTo,
			};
		}

		const expectedSalaryFrom = formGroupValue.professionalInformation?.expectedMonthlySalary?.from;
		if (expectedSalaryFrom) {
			params = {
				...params,
				expected_salary_from: expectedSalaryFrom,
			};
		}

		const expectedSalaryTo = formGroupValue.professionalInformation?.expectedMonthlySalary?.to;
		if (expectedSalaryTo && !formGroupValue.professionalInformation.expectedMonthlySalary?.toEqualsMax) {
			params = {
				...params,
				expected_salary_to: expectedSalaryTo,
			};
		}

		const companyName = formGroupValue.professionalInformation?.companyName;
		if (companyName) {
			params = {
				...params,
				company_name: companyName,
			};
		}

		const university = formGroupValue.educationalInformation?.university;
		if (university) {
			params = {
				...params,
				university,
			};
		}

		const ageFrom = formGroupValue.demographicallyInformation?.ageRange?.from;
		if (ageFrom) {
			params = {
				...params,
				age_from: ageFrom,
			};
		}

		const ageTo = formGroupValue.demographicallyInformation?.ageRange?.to;
		if (ageTo && !formGroupValue.demographicallyInformation.ageRange.toEqualsMax) {
			params = {
				...params,
				age_to: ageTo,
			};
		}

		const name = formGroupValue.personalInformation?.name;
		if (name) {
			params = {
				...params,
				name,
			};
		}

		const mobile = formGroupValue.personalInformation?.mobileNumber;
		if (mobile) {
			params = {
				...params,
				mobile,
			};
		}

		const email = formGroupValue.personalInformation?.email;
		if (email) {
			params = {
				...params,
				email,
			};
		}

		const nationalNumber = formGroupValue.personalInformation?.nationalNumber;
		if (nationalNumber) {
			params = {
				...params,
				national_id: nationalNumber,
			};
		}

		const referenceIdNumber = formGroupValue.personalInformation?.referenceIdNumber;
		if (referenceIdNumber) {
			params = {
				...params,
				reference_id: referenceIdNumber,
			};
		}

		const drivingLicense = formGroupValue.otherInformation?.drivingLicense;
		if (drivingLicense) {
			params = {
				...params,
				driving_license: drivingLicense,
			};
		}

		const profilePic = formGroupValue.otherInformation?.profilePicture;
		if (profilePic) {
			params = {
				...params,
				profile_pic: profilePic,
			};
		}

		const elevatorPitch = formGroupValue.otherInformation?.elevatorPitch;
		if (elevatorPitch) {
			params = {
				...params,
				elevator_pitch: elevatorPitch,
			};
		}

		const lastActiveInDays = formGroupValue.otherInformation?.lastActive;
		if (lastActiveInDays) {
			params = {
				...params,
				last_active_in_days: lastActiveInDays,
			};
		}

		this.filterSubmitted.emit(params);
	}

	filterDropDownValue(control: any, controlKey: string, params: {}): {} {
		const controlValues = Object.keys(control).filter(
			(key: string) => control[key] && !key.includes('selectAll') && !key.includes('searchInput'),
		);
		if (controlValues?.length) {
			params[controlKey] = controlValues;
		}
		return params;
	}
}
