import { JobSeeker } from '@shared/models/applicant';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { Component, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobSeekers } from '@shared/models/applicant';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Tag } from '@shared/models/tag.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { Observable, Subject } from 'rxjs';
import { debounceTime, map, switchMap } from 'rxjs/operators';
import { Filters } from '@shared/models/filterAccordionSection.model';

@Component({
	selector: 'hyr-candidates-list',
	templateUrl: './candidates-list.component.html',
	styleUrls: ['./candidates-list.component.scss'],
})
export class CandidatesListComponent implements OnInit {
	candidates!: JobSeekers | null;
	currency = '';
	pagination: Pagination = getPaginationInitials();
	searchQuery = '';
	term = '';
	filterFormGroupValue = '';
	loadCandidateSubject = new Subject<any>();
	filters: Filters | null = null;

	constructor(
		private candidateSearchService: CandidateSearchService,
		private websiteSettingsService: WebsiteSettingsService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe((settings: WebsiteSettings) => {
			this.currency = settings.default_currency;
		});
		this.loadCandidateSubject
			.pipe(
				debounceTime(200),
				switchMap(() => this.loadCandidates()),
			)
			.subscribe(() => {});
	}
	// TODO: enhance filters form keys
	filter(formGroupValue: any): void {
		this.filterFormGroupValue = formGroupValue;
		const country = Object.keys(formGroupValue.location?.country).filter(
			(key: string) =>
				formGroupValue.location.country[key] && !key.includes('selectAll') && !key.includes('searchInput'),
		);
		let countryParam = '';
		if (country?.length) {
			countryParam = country.join('&country=');
			countryParam = 'country=' + countryParam;
		}
		const city = Object.keys(formGroupValue.location?.city).filter(
			(key: string) =>
				formGroupValue.location.city[key] && !key.includes('selectAll') && !key.includes('searchInput'),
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

		const functionalArea = Object.keys(formGroupValue.professionalInformation?.functionalAreas).filter(
			(key: string) =>
				formGroupValue.professionalInformation.functionalAreas[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let functionalAreaParam = '';
		if (functionalArea?.length) {
			functionalAreaParam = functionalArea.join('&functional_area=');
			functionalAreaParam = 'functional_area=' + functionalArea;
		}

		const sectors = Object.keys(formGroupValue.professionalInformation?.sectors).filter(
			(key: string) =>
				formGroupValue.professionalInformation.sectors[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let sectorsParam = '';
		if (sectors?.length) {
			sectorsParam = sectors.join('&sector=');
			sectorsParam = 'sector=' + sectorsParam;
		}

		const highestEducation = Object.keys(formGroupValue.educationalInformation?.highestEducation).filter(
			(key: string) =>
				formGroupValue.educationalInformation.highestEducation[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let highestEducationParam = '';
		if (highestEducation?.length) {
			highestEducationParam = highestEducation.join('&highest_education=');
			highestEducationParam = 'highest_education=' + highestEducationParam;
		}

		const jobType = Object.keys(formGroupValue.professionalInformation?.jobTypes).filter(
			(key: string) =>
				formGroupValue.professionalInformation?.jobTypes[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let jobTypeParam = '';
		if (jobType?.length) {
			jobTypeParam = jobType.join('&current_job_type=');
			jobTypeParam = 'current_job_type=' + jobTypeParam;
		}

		const experienceLevel = Object.keys(formGroupValue.professionalInformation?.experienceLevels).filter(
			(key: string) =>
				formGroupValue.professionalInformation.sectors[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let experienceLevelParam = '';
		if (experienceLevel?.length) {
			experienceLevelParam = experienceLevel.join('&experience_level=');
			experienceLevelParam = 'experience_level=' + experienceLevelParam;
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

		const noticePeriod = Object.keys(formGroupValue.professionalInformation?.notice_period).filter(
			(key: string) =>
				formGroupValue.professionalInformation?.notice_period[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let noticePeriodParam = '';
		if (noticePeriod?.length) {
			noticePeriodParam = noticePeriod.join('&notice_period=');
			noticePeriodParam = 'notice_period=' + noticePeriodParam;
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

		const studyField = Object.keys(formGroupValue.educationalInformation?.studyMajorsList).filter(
			(key: string) =>
				formGroupValue.educationalInformation.studyMajorsList[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let studyFieldParam = '';
		if (studyField?.length) {
			studyFieldParam = studyField.join('&study_field=');
			studyFieldParam = 'study_field=' + studyFieldParam;
		}

		const languages = Object.keys(formGroupValue.educationalInformation?.languages).filter(
			(key: string) =>
				formGroupValue.educationalInformation?.languages[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let languagesParam = '';
		if (languages?.length) {
			languagesParam = languages.join('&languages=');
			languagesParam = 'languages=' + languagesParam;
		}

		const nationality = Object.keys(formGroupValue.demographicallyInformation?.nationalities).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.nationalities[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let nationalityParam = '';
		if (nationality?.length) {
			nationalityParam = nationality.join('&nationality=');
			nationalityParam = 'nationality=' + nationalityParam;
		}

		const visaStatus = Object.keys(formGroupValue.demographicallyInformation?.visaStatuses).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.visaStatuses[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let visaStatusParam = '';
		if (visaStatus?.length) {
			visaStatusParam = visaStatus.join('&visa_status=');
			visaStatusParam = 'visa_status=' + visaStatusParam;
		}

		const gender = Object.keys(formGroupValue.demographicallyInformation?.gender).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.gender[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let genderParam = '';
		if (gender?.length) {
			genderParam = gender.join('&gender=');
			genderParam = 'gender=' + genderParam;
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

		const maritalStatus = Object.keys(formGroupValue.demographicallyInformation?.maritalStatuses).filter(
			(key: string) =>
				formGroupValue.demographicallyInformation?.maritalStatuses[key] &&
				!key.includes('selectAll') &&
				!key.includes('searchInput'),
		);
		let maritalStatusParam = '';
		if (maritalStatus?.length) {
			maritalStatusParam = maritalStatus.join('&marital_status=');
			maritalStatusParam = 'marital_status=' + maritalStatusParam;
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
		let termParam = '';
		if (this.term) {
			termParam = 'term=' + this.term;
		}

		this.searchQuery = [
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
			termParam,
			noticePeriodParam,
			nationalNumberParam,
			referenceIdNumberParam,
		]
			.filter((param: string) => param)
			.join('&');
		this.pagination.page = 1;
		this.loadCandidateSubject.next();
	}

	search($event: any): void {
		this.term = $event?.query;
		this.pagination.page = 1;
		if (this.filterFormGroupValue) {
			this.filter(this.filterFormGroupValue);
		} else {
			this.searchQuery = `term=${$event?.query}`;
			this.loadCandidateSubject.next();
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.loadCandidates();
	}

	loadCandidates(): Observable<any> {
		return this.candidateSearchService.get(this.searchQuery, this.pagination.page).pipe(
			map((result: any) => {
				this.candidates = result.data;
				this.filters = result.filter;
				this.setPagination(result.data.page, result.data.totalDocs, result.data.limit);
			}),
		);
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = getPaginationInitials();
		}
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

	reset(): void {
		this.filters = null;
		this.candidates = null;
		this.searchQuery = '';
		this.term = '';
		this.filterFormGroupValue = '';
	}
}
