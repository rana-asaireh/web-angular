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
	@Input() candidates!: JobSeekers;
	@Input() title = '';
	@Input() hideStatus = false;
	@Input() filters: Filters | null = null;
	@Output() removedFromFolder = new EventEmitter();
	@Output() pageChanged = new EventEmitter();
	@Output() searchSubmitted = new EventEmitter();
	@Output() filterSubmitted = new EventEmitter();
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
		const country = Object.keys(formGroupValue.location?.country).filter(
			(key: string) => formGroupValue.location.country[key] && !key.includes('selectAll'),
		);
		let countryParam = '';
		if (country?.length) {
			countryParam = country.join('&country=');
			countryParam = 'country=' + countryParam;
		}
		const city = Object.keys(formGroupValue.location?.city).filter(
			(key: string) => formGroupValue.location.city[key] && !key.includes('selectAll'),
		);
		let cityParam = '';
		if (city?.length) {
			cityParam = city.join('&city=');
			cityParam = 'city=' + cityParam;
		}
		const yearsOfExperienceFrom = formGroupValue.professionalInformation?.yearsOfExperience?.from;
		let yearsOfExperienceFromParam = '';
		if (yearsOfExperienceFrom) {
			yearsOfExperienceFromParam = 'years_of_experience_from=' + yearsOfExperienceFrom;
		}
		const yearsOfExperienceTo = formGroupValue.professionalInformation?.yearsOfExperience?.to;
		let yearsOfExperienceToParam = '';
		if (yearsOfExperienceTo && !formGroupValue.professionalInformation.yearsOfExperience?.toEqualsMax) {
			yearsOfExperienceToParam = 'years_of_experience_to=' + yearsOfExperienceTo;
		}

		const functionalArea = formGroupValue.professionalInformation?.functionalAreas;
		let functionalAreaParam = '';
		if (functionalArea) {
			functionalAreaParam = 'functional_area=' + functionalArea;
		}

		const sectors = formGroupValue.professionalInformation?.sectors;
		let sectorsParam = '';
		if (sectors) {
			sectorsParam = 'sector=' + sectors;
		}
		const highestEducation = formGroupValue.educationalInformation?.highestEducation;
		let highestEducationParam = '';
		if (highestEducation) {
			highestEducationParam = 'highest_education=' + highestEducation;
		}
		const jobType = formGroupValue.professionalInformation?.jobTypes;
		let jobTypeParam = '';
		if (jobType) {
			jobTypeParam = 'current_job_type=' + jobType;
		}
		const experienceLevel = formGroupValue.professionalInformation?.experienceLevels;
		let experienceLevelParam = '';
		if (experienceLevel) {
			experienceLevelParam = 'experience_level=' + experienceLevel;
		}

		const salaryFrom = formGroupValue.professionalInformation?.currentlyMonthlySalary?.from;
		let salaryFromParam = '';
		if (salaryFrom) {
			salaryFromParam = 'salary_from=' + salaryFrom;
		}
		const salaryTo = formGroupValue.professionalInformation?.currentlyMonthlySalary?.to;
		let salaryToParam = '';
		if (salaryTo && !formGroupValue.professionalInformation.currentlyMonthlySalary?.toEqualsMax) {
			salaryToParam = 'salary_to=' + salaryTo;
		}

		const noticePeriod = formGroupValue.professionalInformation?.notice_period;
		let noticePeriodParam = '';
		if (noticePeriod) {
			noticePeriodParam = 'notice_period=' + noticePeriod;
		}

		const expectedSalaryFrom = formGroupValue.professionalInformation?.expectedMonthlySalary?.from;
		let expectedSalaryFromParam = '';
		if (expectedSalaryFrom) {
			expectedSalaryFromParam = 'expected_salary_from=' + expectedSalaryFrom;
		}
		const expectedSalaryTo = formGroupValue.professionalInformation?.expectedMonthlySalary?.to;
		let expectedSalaryToParam = '';
		if (expectedSalaryTo && !formGroupValue.professionalInformation.expectedMonthlySalary?.toEqualsMax) {
			expectedSalaryToParam = 'expected_salary_to=' + expectedSalaryTo;
		}

		const companyName = formGroupValue.professionalInformation?.companyName;
		let companyNameParam = '';
		if (companyName) {
			companyNameParam = 'company_name=' + companyName;
		}

		const university = formGroupValue.educationalInformation?.university;
		let universityParam = '';
		if (university) {
			universityParam = 'university=' + university;
		}

		const studyField = formGroupValue.educationalInformation?.studyMajorsList;
		let studyFieldParam = '';
		if (studyField) {
			studyFieldParam = 'study_field=' + studyField;
		}

		const languages = formGroupValue.educationalInformation?.languages;
		let languagesParam = '';
		if (languages) {
			languagesParam = 'languages=' + languages;
		}

		const nationality = formGroupValue.demographicallyInformation?.nationalities;
		let nationalityParam = '';
		if (nationality) {
			nationalityParam = 'nationality=' + nationality;
		}

		const visaStatus = formGroupValue.demographicallyInformation?.visaStatuses;
		let visaStatusParam = '';
		if (visaStatus) {
			visaStatusParam = 'visa_status=' + visaStatus;
		}

		const gender = formGroupValue.demographicallyInformation?.gender;
		let genderParam = '';
		if (gender) {
			genderParam = 'gender=' + gender;
		}

		const ageFrom = formGroupValue.demographicallyInformation?.ageRange?.from;
		let ageFromParam = '';
		if (ageFrom) {
			ageFromParam = 'age_from=' + ageFrom;
		}

		const ageTo = formGroupValue.demographicallyInformation?.ageRange?.to;
		let ageToParam = '';
		if (ageTo && !formGroupValue.demographicallyInformation.ageRange.toEqualsMax) {
			ageToParam = 'age_to=' + ageTo;
		}

		const maritalStatus = formGroupValue.demographicallyInformation?.maritalStatuses;
		let maritalStatusParam = '';
		if (maritalStatus) {
			maritalStatusParam = 'marital_status=' + maritalStatus;
		}
		const name = formGroupValue.personalInformation?.name;
		let nameParam = '';
		if (name) {
			nameParam = 'name=' + name;
		}

		const mobile = formGroupValue.personalInformation?.mobileNumber;
		let mobileParam = '';
		if (mobile) {
			mobileParam = 'mobile=' + mobile;
		}

		const email = formGroupValue.personalInformation?.email;
		let emailParam = '';
		if (email) {
			emailParam = 'email=' + email;
		}

		const nationalNumber = formGroupValue.personalInformation?.nationalNumber;
		let nationalNumberParam = '';
		if (nationalNumber) {
			nationalNumberParam = 'national_id=' + nationalNumber;
		}

		const referenceIdNumber = formGroupValue.personalInformation?.referenceIdNumber;
		let referenceIdNumberParam = '';
		if (referenceIdNumber) {
			referenceIdNumberParam = 'reference_id=' + referenceIdNumber;
		}

		const drivingLicense = formGroupValue.otherInformation?.drivingLicense;
		let drivingLicenseParam = '';
		if (drivingLicense) {
			drivingLicenseParam = 'driving_license=' + drivingLicense;
		}

		const profilePic = formGroupValue.otherInformation?.profilePicture;
		let profilePicParam = '';
		if (profilePic) {
			profilePicParam = 'profile_pic=' + profilePic;
		}

		const elevatorPitch = formGroupValue.otherInformation?.elevatorPitch;
		let elevatorPitchParam = '';
		if (elevatorPitch) {
			elevatorPitchParam = 'elevator_pitch=' + elevatorPitch;
		}

		const lastActiveInDays = formGroupValue.otherInformation?.lastActive;
		let lastActiveInDaysParam = '';
		if (lastActiveInDays) {
			lastActiveInDaysParam = 'last_active_in_days=' + lastActiveInDays;
		}

		const searchQuery = [
			countryParam,
			cityParam,
			yearsOfExperienceFromParam,
			yearsOfExperienceToParam,
			functionalAreaParam,
			sectorsParam,
			highestEducationParam,
			jobTypeParam,
			experienceLevelParam,
			salaryFromParam,
			salaryToParam,
			expectedSalaryFromParam,
			expectedSalaryToParam,
			companyNameParam,
			universityParam,
			studyFieldParam,
			languagesParam,
			nationalityParam,
			visaStatusParam,
			genderParam,
			ageFromParam,
			ageToParam,
			maritalStatusParam,
			nameParam,
			mobileParam,
			emailParam,
			drivingLicenseParam,
			profilePicParam,
			elevatorPitchParam,
			lastActiveInDaysParam,
			noticePeriodParam,
			nationalNumberParam,
			referenceIdNumberParam,
		]
			.filter((param: string) => param)
			.join('&');
		this.filterSubmitted.emit(searchQuery);
	}
}
