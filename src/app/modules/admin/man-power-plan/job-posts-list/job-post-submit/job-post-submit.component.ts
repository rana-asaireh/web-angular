import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AdminsList } from '@shared/models/admin.model';
import { UnitApprover } from '@shared/models/job-post.model';
import { OrgStructure, Unit } from '@shared/models/org-structure';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { yearMonthDay } from '@shared/utilities/dates';
import { combineLatest } from 'rxjs';
import { OrgStructureUnitsService } from '../../../org-structure/org-structure-units/services/org-structure-units.service';
import { OrgStructureService } from '../../../org-structure/service/org-structure.service';
import { JobPostListService } from '../job-post-list.service';
import { User } from '@shared/models/user.model';

@Component({
	selector: 'hyr-job-post-submit',
	templateUrl: './job-post-submit.component.html',
	styleUrls: ['./job-post-submit.component.scss'],
})
export class JobPostSubmitComponent implements OnInit, OnChanges {
	@Input() id = '';
	@Input() formInitialValue: any = null;
	@Output() fullDetailsOpened: EventEmitter<any> = new EventEmitter();
	isFullDetails = false;
	form: FormGroup = new FormGroup({});
	salaryScaleLevels: SalaryScaleLevel[] = [];
	orgStructureList: OrgStructure[] = [];
	adminList: AdminsList | null = null;
	recruiters: AdminsList | null = null;
	loading = false;
	constructor(
		/* private salaryScaleService: SalaryScaleService, */
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.loadData();
	}

	loadData(): void {
		combineLatest([
			this.orgStructureService.getCurrentUserOrgStructures(),
			this.orgStructureUnitsService.getAdmins(1000),
		]).subscribe(([orgStructureList, adminList]) => {
			this.orgStructureList = orgStructureList;
			this.adminList = adminList;
			// TODO: this list should be loaded from recruiters only api
			this.recruiters = { ...adminList };
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.id?.currentValue) {
			this.isFullDetails = true;
		}
	}

	closeModal(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			if (this.id) {
				// update
			} else {
				this.createJobPost();
			}
		}
	}

	createJobPost(): void {
		const formData = this.form.value;
		const levelsApprovers: UnitApprover[] = [];
		const orgStructure = this.orgStructureList?.find(org => {
			return formData.orgStructure === org._id;
		});
		if (orgStructure) {
			const hiringManagers: any[] = [];
			orgStructure.levels.forEach(level => {
				const levelApproversControlName = this.jobPostListService.getLevelControlName(
					'orgStructureLevelApprovers',
					level,
				);
				const levelControlName = this.jobPostListService.getLevelControlName('orgStructureLevels', level);
				const levelSelectedUnitId = formData.orgStructureLevels[levelControlName];
				levelsApprovers.push({
					unit_id: levelSelectedUnitId,
					admins: formData.orgStructureLevelApprovers[levelApproversControlName],
				});
				const unit = (level.units as Array<Unit>).find(u => u._id === levelSelectedUnitId);
				if (unit) {
					hiringManagers.push({
						admins: (unit.hiring_managers as Array<User>).map(approver => approver._id) || [],
						unit_id: levelSelectedUnitId,
					});
				}
			});

			let dataToSave = {
				basic_details: {
					org_structure_units: Object.values(formData.orgStructureLevels),
					title: formData.title,
					org_structure: formData.orgStructure,
					recruiters: formData.recruiters,
					approvers: levelsApprovers,
					budgeted: !!formData.budgeted,
					number_of_vacancies: formData.numberOfVacancies,
					hiring_managers: hiringManagers,
				},
				extra_details: {},
				preferable: {},
				selection_criteria: {},
			};

			if (this.isFullDetails) {
				dataToSave = {
					...dataToSave,
					extra_details: {
						job_type: formData.jobType,
						job_country: formData.countryOfTheJob,
						job_city: formData.cityOfTheJob,
						sector: formData.sector,
						functional_area: formData.functionalArea,
						minimum_education: formData.minimumEducation,
						experience_level: formData.experienceLevel,
						benefits: Object.keys(formData.benefitsFormGroup || {}).filter(
							key => formData.benefitsFormGroup[key],
						),
						start_date: yearMonthDay(formData.jobStartDate),
						expiry_date: yearMonthDay(formData.jobExpiryDate),
						years_of_experience_from: formData.yearsOfExperienceFrom,
						years_of_experience_to: formData.yearsOfExperienceTo,
						expected_monthly_salary_from: formData.expectedMonthlySalaryFrom,
						expected_monthly_salary_to: formData.expectedMonthlySalaryTo,
						internal_hiring: !!formData.internalHiring,
						job_description: formData.jobDescription,
						job_requirements: formData.jobRequirements,
						joining_date: yearMonthDay(formData.joiningDate),
						immediately: !!formData.immediately,
					},
					preferable: {
						skills: formData.skills,
						languages: formData.languagesKnown,
						nationalities: formData.nationalities,
						visa_status: formData.visaStatus,
						driving_license: !!formData.drivingLicense,
						country: formData.country,
						gender: formData.gender,
						marital_status: formData.martialStatus,
					},
					selection_criteria: {
						applicant_location: !!formData.criteriaApplicantLocation,
						age: !!formData.criteriaAge,
						applicant_city: !!formData.criteriaApplicantCity,
						years_of_experience: !!formData.criteriaYearOfExperience,
						applicant_nationality: !!formData.criteriaApplicantNationality,
						experience_level: !!formData.criteriaExperienceLevel,
						gender: !!formData.criteriaGender,
						language: !!formData.criteriaLanguage,
					},
				};
				this.jobPostListService.createWithFullDetails(dataToSave as any).subscribe(
					() => {
						this.toastService.show('man_power_plan.create_successful', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.activeModal.close();
					},
					error => {
						this.toastService.show(error?.error?.message, {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			} else {
				this.jobPostListService.createWithBasicDetails(dataToSave as any).subscribe(
					() => {
						this.toastService.show('man_power_plan.create_successful', {
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.activeModal.close();
					},
					error => {
						this.toastService.show(error?.error?.message, {
							classname: 'bg-danger text-light',
							delay: TOAST_DEFAULT_DELAY,
						});
						this.loading = false;
					},
					() => {
						this.loading = false;
					},
				);
			}
		}
	}

	seeFullDetails(): void {
		// here we need to save the data already entered and bring it up on the full form\
		this.fullDetailsOpened.emit(this.form.value);
	}
}
