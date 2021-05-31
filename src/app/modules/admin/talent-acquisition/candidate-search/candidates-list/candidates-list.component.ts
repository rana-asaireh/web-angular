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
		const country = Object.keys(formGroupValue.location?.country).filter(
			(key: string) =>
				formGroupValue.location.country[key] && !key.includes('selectAll') && !key.includes('searchInput'),
		);
		if (country?.length) {
			params = {
				...params,
				country,
			};
		}

		const city = Object.keys(formGroupValue.location?.city).filter(
			(key: string) =>
				formGroupValue.location.city[key] && !key.includes('selectAll') && !key.includes('searchInput'),
		);

		if (city?.length) {
			params = {
				...params,
				city,
			};
		}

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

		const functionalArea = Object.keys(formGroupValue.professionalInformation?.functionalAreas).filter(
			(key: string) =>
				formGroupValue.professionalInformation.functionalAreas[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);

		if (functionalArea?.length) {
			params = {
				...params,
				functional_area: functionalArea,
			};
		}

		const sector = Object.keys(formGroupValue.professionalInformation?.sectors).filter(
			(key: string) =>
				formGroupValue.professionalInformation.sectors[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (sector?.length) {
			params = {
				...params,
				sector,
			};
		}

		const highestEducation = Object.keys(formGroupValue.educationalInformation?.highestEducation).filter(
			(key: string) =>
				formGroupValue.educationalInformation.highestEducation[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (highestEducation?.length) {
			params = {
				...params,
				highest_education: highestEducation,
			};
		}

		const jobType = Object.keys(formGroupValue.professionalInformation?.jobTypes).filter(
			(key: string) =>
				formGroupValue.professionalInformation?.jobTypes[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (jobType?.length) {
			params = {
				...params,
				current_job_type: jobType,
			};
		}

		const experienceLevel = Object.keys(formGroupValue.professionalInformation?.experienceLevels).filter(
			(key: string) =>
				formGroupValue.professionalInformation.sectors[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (experienceLevel?.length) {
			params = {
				...params,
				experience_level: experienceLevel,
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

		const noticePeriod = Object.keys(formGroupValue.professionalInformation?.notice_period).filter(
			(key: string) =>
				formGroupValue.professionalInformation?.notice_period[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (noticePeriod?.length) {
			params = {
				...params,
				notice_period: noticePeriod,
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

		const studyField = Object.keys(formGroupValue.educationalInformation?.studyMajorsList).filter(
			(key: string) =>
				formGroupValue.educationalInformation.studyMajorsList[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (studyField?.length) {
			params = {
				...params,
				study_field: studyField,
			};
		}

		const languages = Object.keys(formGroupValue.educationalInformation?.languages).filter(
			(key: string) =>
				formGroupValue.educationalInformation?.languages[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (languages?.length) {
			params = {
				...params,
				languages,
			};
		}

		const nationality = Object.keys(formGroupValue.demographicallyInformation?.nationalities).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.nationalities[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (nationality?.length) {
			params = {
				...params,
				nationality,
			};
		}

		const visaStatus = Object.keys(formGroupValue.demographicallyInformation?.visaStatuses).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.visaStatuses[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (visaStatus?.length) {
			params = {
				...params,
				visa_status: visaStatus,
			};
		}

		const gender = Object.keys(formGroupValue.demographicallyInformation?.gender).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.gender[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (gender?.length) {
			params = {
				...params,
				gender,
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

		const maritalStatus = Object.keys(formGroupValue.demographicallyInformation?.maritalStatuses).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.maritalStatuses[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		if (maritalStatus?.length) {
			params = {
				...params,
				marital_status: maritalStatus,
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
}
