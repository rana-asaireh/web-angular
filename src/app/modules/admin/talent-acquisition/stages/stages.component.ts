import { Component, OnInit } from '@angular/core';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { getPaginationInitials, STAGE_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Applicant, Applicants } from '@shared/models/applicant';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PermissionsService } from '../services/permissions.service';
import { Admin } from '@shared/models/admin.model';
import { APPLICATION_STAGES } from '@shared/constants';
import { Stage } from '@shared/models/stages.model';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-stages',
	templateUrl: './stages.component.html',
	styleUrls: ['./stages.component.scss'],
})
export class StagesComponent implements OnInit {
	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private route: ActivatedRoute,
		private websiteSettingsService: WebsiteSettingsService,
		private toastService: ToastService,
		private translateService: TranslateService,
		public modalService: NgbModal,
		private permissionsService: PermissionsService,
	) {}

	stagesList: Stage[] = [];
	actions: string[] = [];
	applicantsList!: Applicants;
	jobId = '';
	jobDetails!: JobPost;
	jobRecruiters: Admin[] = [];
	formGroup: FormGroup = new FormGroup({});
	pagination: Pagination = getPaginationInitials();
	activeStage: Stage = {
		_id: '',
		name: APPLICATION_STAGES.APPLICATION,
		total_job_applications: 0,
		actions: [],
		order: 0,
		fixed_name: '',
		fixed: false,
		skippable: false,
		deletable: false,
		applications_count: 0,
		deleted: false,
		final_stage: false,
		count: 0,
	};
	defaultCurrency = '';
	selectedApplicantsIds: string[] = [];

	ngOnInit(): void {
		this.route.paramMap.subscribe((params: ParamMap) => {
			this.jobId = params.get('jobId') as string;
			this.getStagesList(this.jobId);
			this.getJobDetails(this.jobId);
		});
		this.getWebsiteSettings();
	}

	getJobDetails(jobId: string): void {
		this.talentAcquisitionService.getJobPostById(jobId).subscribe(data => {
			this.jobDetails = data;
			this.loadJobRecruiters(data.basic_details.recruiters);
		});
	}

	loadJobRecruiters(jobRecruiters: Admin[]): void {
		this.jobRecruiters = jobRecruiters;
		/* here job recruiters are passed to the service to avoid reloading the job post each time the check is needed
           the recruiters are used to make sure that when the admin is a hiring manager and a recruiter, the admin is given
           access correctly */
		if (!this.permissionsService.hasAccessToAllStages(this.jobRecruiters)) {
			// this means this is the hiring manager of the job
			// show only the download cv action
			this.actions.push('show_applicant_cv');
		} else {
			this.actions = [];
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe((settings: any) => {
			this.defaultCurrency = settings.default_currency;
		});
	}

	getStagesList(jobId: string): void {
		this.talentAcquisitionService.getStagesList(jobId).subscribe((data: Stage[]) => {
			this.stagesList = data;
			if (!this.permissionsService.hasAccessToAllStages(this.jobRecruiters)) {
				// this means this is the hiring manager of the job so show only the shared stage
				this.goToSharedStage();
			} else {
				this.getApplicantsList(this.jobId);
			}
		});
	}

	goToSharedStage(): void {
		const stage = this.getStage(STAGE_ACTIONS.PROFILE_APPROVAL);
		if (stage) {
			this.activeStage = stage;
			this.getApplicantsList(this.jobId, this.activeStage._id);
		}
	}

	getStage(actionName: string): Stage | null {
		for (const stageObj of this.stagesList) {
			if (stageObj.actions) {
				for (const action of stageObj.actions) {
					if (action.name === actionName) {
						return stageObj;
					}
				}
			}
		}
		return null;
	}

	isSharedStage(stage: Stage): boolean {
		// TODO: remove test code
		console.log('stage', stage);
		return true;
		/* 	if (stage.actions) {
			return !!stage.actions.find(action => action.name === 'shared');
		}
		return false; */
	}

	stageSelected(stage: Stage): void {
		if (!this.permissionsService.hasAccessToAllStages(this.jobRecruiters) && !this.isSharedStage(stage)) {
			// this means this is the hiring manager of the job so show only the shared stage
			this.toastService.show(
				this.translateService.instant('talent_acquisition.not_allowed_to_access_this_stage'),
				{
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				},
			);
			return;
		}
		this.selectedApplicantsIds = [];
		this.activeStage = stage;
		this.getApplicantsList(this.jobId, this.activeStage._id);
	}

	getApplicantsList(jobId: string, stageId: string = '', page: number = 1): void {
		this.talentAcquisitionService.getApplicantsList(jobId, stageId, page).subscribe((data: any) => {
			this.applicantsList = data as Applicants;
			this.setPagination(1, data.totalDocs, data.limit);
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
		this.getApplicantsList(this.jobId, this.activeStage._id, page);
	}

	cvUploaded(formData: any): void {
		if (this.jobId) {
			formData.cvs = [
				{
					file: formData.cv,
					default: true,
				},
			];

			const candidateCvData = {
				jobseeker: formData,
				job_post: this.jobId,
			};

			this.talentAcquisitionService.uploadCandidateCV(candidateCvData).subscribe(() => {
				this.toastService.show(
					this.translateService.instant('talent_acquisition.new_job_seeker_has_been_created'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				this.closeModal();
			});
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	applicantToggled(applicantData: Applicant): void {
		const selectedApplicationIndex = this.selectedApplicantsIds.findIndex((id: string) => {
			return applicantData._id === id;
		});

		if (selectedApplicationIndex < 0) {
			this.selectedApplicantsIds.push(applicantData._id);
		} else {
			this.selectedApplicantsIds.splice(selectedApplicationIndex, 1);
		}
	}

	bulkFeedbackSubmitted($event: any): void {
		const bulkFeedbackData = {
			from: $event.range?.from,
			to: $event.range?.to,
			new_application_stage: $event?.selectedStage.stage,
			current_application_stage: this.activeStage._id,
			job_post: this.jobId,
		};
		this.closeModal();

		this.talentAcquisitionService.submitBulkFeedback(bulkFeedbackData).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.candidate_s_moved_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});

			// refresh the stages
			this.getStagesList(this.jobId);
			this.getApplicantsList(this.jobId, this.activeStage._id);
		});
	}

	filterApplicationList(formGroupValue: any): void {
		const country = Object.keys(formGroupValue.location.country).filter(
			(key: string) => formGroupValue.location.country[key] && !key.includes('selectAll'),
		);
		let countryParam = '';
		if (country?.length) {
			countryParam = country.join('&country=');
			countryParam = 'country=' + countryParam;
		}
		const yearsOfExperienceFrom = formGroupValue.professionalInformation.yearsOfExperience?.from;
		let yearsOfExperienceFromParam = '';
		if (yearsOfExperienceFrom) {
			yearsOfExperienceFromParam = 'years_of_experience_from=' + yearsOfExperienceFrom;
		}
		const yearsOfExperienceTo = formGroupValue.professionalInformation.yearsOfExperience?.to;
		let yearsOfExperienceToParam = '';
		if (yearsOfExperienceTo && !formGroupValue.professionalInformation.yearsOfExperience?.toEqualsMax) {
			yearsOfExperienceToParam = 'years_of_experience_to=' + yearsOfExperienceTo;
		}
		console.log(yearsOfExperienceToParam);

		const functionalArea = formGroupValue.professionalInformation.functionalAreas;
		let functionalAreaParam = '';
		if (functionalArea) {
			functionalAreaParam = 'functional_area=' + functionalArea;
		}

		const sectors = formGroupValue.professionalInformation.sectors;
		let sectorsParam = '';
		if (sectors) {
			sectorsParam = 'sectors=' + sectors;
		}
		const highestEducation = formGroupValue.professionalInformation.highest_education;
		let highestEducationParam = '';
		if (highestEducation) {
			highestEducationParam = 'highest_education=' + highestEducation;
		}
		const experienceLevel = formGroupValue.professionalInformation.experience_level;
		let experienceLevelParam = '';
		if (experienceLevel) {
			experienceLevelParam = 'experience_level=' + experienceLevel;
		}

		const salaryFrom = formGroupValue.professionalInformation.currentlyMonthlySalary?.from;
		let salaryFromParam = '';
		if (salaryFrom) {
			salaryFromParam = 'salary_from=' + salaryFrom;
		}
		const salaryTo = formGroupValue.professionalInformation.currentlyMonthlySalary?.to;
		let salaryToParam = '';
		if (salaryTo && !formGroupValue.professionalInformation.currentlyMonthlySalary?.toEqualsMax) {
			salaryToParam = 'salary_to=' + salaryTo;
		}

		const expectedSalaryFrom = formGroupValue.professionalInformation.expectedMonthlySalary?.from;
		let expectedSalaryFromParam = '';
		if (expectedSalaryFrom) {
			expectedSalaryFromParam = 'expected_salary_from=' + expectedSalaryFrom;
		}
		const expectedSalaryTo = formGroupValue.professionalInformation.expectedMonthlySalary?.to;
		let expectedSalaryToParam = '';
		if (expectedSalaryTo && !formGroupValue.professionalInformation.expectedMonthlySalary?.toEqualsMax) {
			expectedSalaryToParam = 'expected_salary_to=' + expectedSalaryTo;
		}

		const companyName = formGroupValue.professionalInformation.companyName;
		let companyNameParam = '';
		if (companyName) {
			companyNameParam = 'company_name=' + companyName;
		}

		const university = formGroupValue.educationalInformation.university;
		let universityParam = '';
		if (university) {
			universityParam = 'university=' + university;
		}

		const studyField = formGroupValue.educationalInformation.studyMajorsList;
		let studyFieldParam = '';
		if (studyField) {
			studyFieldParam = 'study_field=' + studyField;
		}

		const languages = formGroupValue.educationalInformation.languages;
		let languagesParam = '';
		if (languages) {
			languagesParam = 'languages=' + languages;
		}

		const nationality = formGroupValue.demographicallyInformation.nationality;
		let nationalityParam = '';
		if (nationality) {
			nationalityParam = 'nationality=' + nationality;
		}

		const visaStatus = formGroupValue.demographicallyInformation.visaStatuses;
		let visaStatusParam = '';
		if (visaStatus) {
			visaStatusParam = 'visa_status=' + visaStatus;
		}

		const gender = formGroupValue.demographicallyInformation.gender;
		let genderParam = '';
		if (gender) {
			genderParam = 'gender=' + gender;
		}

		const ageFrom = formGroupValue.demographicallyInformation.ageRange.from;
		let ageFromParam = '';
		if (ageFrom) {
			ageFromParam = 'age_from=' + ageFrom;
		}

		const ageTo = formGroupValue.demographicallyInformation.ageRange.to;
		let ageToParam = '';
		if (ageTo && !formGroupValue.demographicallyInformation.ageRange.toEqualsMax) {
			ageToParam = 'age_to=' + ageTo;
		}

		const maritalStatus = formGroupValue.demographicallyInformation.maritalStatuses;
		let maritalStatusParam = '';
		if (maritalStatus) {
			maritalStatusParam = 'marital_status=' + maritalStatus;
		}

		const name = formGroupValue.personalInformation.name;
		let nameParam = '';
		if (name) {
			nameParam = 'const=' + name;
		}

		const mobile = formGroupValue.personalInformation.mobileNumber;
		let mobileParam = '';
		if (mobile) {
			mobileParam = 'mobile=' + mobile;
		}

		const email = formGroupValue.personalInformation.email;
		let emailParam = '';
		if (email) {
			emailParam = 'const=' + email;
		}

		const drivingLicense = formGroupValue.otherInformation.drivingLicense;
		let drivingLicenseParam = '';
		if (drivingLicense) {
			drivingLicenseParam = 'driving_license=' + drivingLicense;
		}

		const profilePic = formGroupValue.otherInformation.profilePic;
		let profilePicParam = '';
		if (profilePic) {
			profilePicParam = 'profile_pic=' + profilePic;
		}

		const elevatorPitch = formGroupValue.otherInformation.elevatorPitch;
		let elevatorPitchParam = '';
		if (elevatorPitch) {
			elevatorPitchParam = 'elevator_pitch=' + elevatorPitch;
		}

		const lastActiveInDays = formGroupValue.otherInformation.lastActive;
		let lastActiveInDaysParam = '';
		if (lastActiveInDays) {
			lastActiveInDaysParam = 'last_active_in_days=' + lastActiveInDays;
		}
		const term = formGroupValue.query;
		let termParam = '';
		if (term) {
			termParam = 'const=' + term;
		}

		const paramArray = [
			countryParam,
			yearsOfExperienceFromParam,
			yearsOfExperienceToParam,
			functionalAreaParam,
			sectorsParam,
			highestEducationParam,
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
		]
			.filter((param: string) => param)
			.join('&');

		this.talentAcquisitionService
			.getApplicantsList(this.jobId, this.activeStage._id, 1, paramArray)
			.subscribe((data: any) => {
				this.applicantsList = data as Applicants;
				this.setPagination(1, data.totalDocs, data.limit);
			});
	}
}
