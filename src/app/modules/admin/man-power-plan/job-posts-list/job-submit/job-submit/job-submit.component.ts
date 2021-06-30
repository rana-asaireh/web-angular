import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OrgStructure } from '@shared/models/org-structure';
import { Admin, AdminsList } from '@shared/models/admin.model';
import { ScaleLevel } from '@shared/models/salary-scale';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostListService } from '../../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../../../org-structure/service/org-structure.service';
import { OrgStructureUnitsService } from '../../../../org-structure/org-structure-units/services/org-structure-units.service';
import { SalaryScaleService } from '../../../../offer-settings/salary-scale/service/salary-scale.service';
import { TranslateService } from '@ngx-translate/core';
import { combineLatest } from 'rxjs';
import { JOB_POST_ITEM_ACTIONS, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobPost, UnitApprover } from '@shared/models/job-post.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { JobPostSubmitService } from '../job-post-submit.service';

@Component({
	selector: 'hyr-job-submit',
	templateUrl: './job-submit.component.html',
	styleUrls: ['./job-submit.component.scss'],
})
export class JobSubmitComponent implements OnInit {
	@Input() id = '';
	@Input() formInitialValue: any = null;
	@Input() isEdit = false;
	@Output() fullDetailsOpened: EventEmitter<any> = new EventEmitter();
	requestJob = false;
	isFullDetails = false;
	form: FormGroup = new FormGroup({});
	orgStructureList: OrgStructure[] = [];
	loading = false;
	admins: AdminsList | null = null;
	recruitersList: AdminsList | null = null;
	salaryScaleLevels: ScaleLevel[] = [];
	salaryScaleLevelsCopy: ScaleLevel[] = [];
	nominatedCandidatesCVsUploaded: boolean[] = [];
	nominatedCandidatesEmailsUnique: boolean[] = [];

	constructor(
		public activeModal: NgbActiveModal,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private jobPostSubmitService: JobPostSubmitService,
		private orgStructureService: OrgStructureService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private salaryScaleService: SalaryScaleService,
		private translateService: TranslateService,
		private activatedRoute: ActivatedRoute,
		private location: Location,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('id') as string;
			if (this.id) {
				this.activatedRoute.queryParams.subscribe(queryStrings => {
					this.requestJob = queryStrings.requestJob !== 'false';
				});
			}
		});
		this.loadData();
	}

	loadData(): void {
		combineLatest([
			this.orgStructureService.getCurrentUserOrgStructures(),
			this.orgStructureUnitsService.getAdmins('active', 1000),
			// here we need to load salary scale levels
			this.salaryScaleService.getSalaryScaleLevels(),
		]).subscribe(([currentUserOrgStructures, admins, salaryScaleStructure]) => {
			this.orgStructureList = currentUserOrgStructures;
			this.admins = admins;
			this.recruitersList = { ...admins };
			this.salaryScaleLevelsCopy = salaryScaleStructure;
			// if id passed, then we are editing job post
			if (this.id) {
				this.salaryScaleLevels = salaryScaleStructure;
				this.isFullDetails = true;
				// here we need to load job post data
				this.jobPostSubmitService.getJobPost(this.id).subscribe(response => {
					this.formInitialValue = this.jobPostSubmitService.fromAPIModelToFormModel(response);
				});
			}
		});
	}

	closeModal(): void {
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.form.valid && this.allNominatedCandidatesEmailsUnique()) {
			if (!this.startAndExpiryDatesValid()) {
				this.toastService.show(this.translateService.instant('man_power_plan.start_expiry_dates_validation'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			if (!this.allNominatedCandidatesCVsUploaded()) {
				this.toastService.show(this.translateService.instant('settings.upload_not_done'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			if (!this.yearsOfExperienceValid()) {
				this.toastService.show(this.translateService.instant('man_power_plan.years_of_experience_validation'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			if (!this.expectedMonthlySalaryValid()) {
				this.toastService.show(
					this.translateService.instant('man_power_plan.expected_monthly_salary_validation'),
					{
						classname: 'bg-danger text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				return;
			}
			const formData = this.form.value;
			const orgStructure = this.orgStructureList?.find(org => {
				return formData.orgStructure === org._id;
			});
			if (orgStructure) {
				const levelsApprovers: UnitApprover[] = [];
				const hiringManagers: any[] = [];
				orgStructure.levels.forEach(level => {
					const levelApproversControlName = this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevelApprovers',
						level,
					);
					const levelControlName = this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level);
					const levelSelectedUnitId = formData.orgStructureLevels[levelControlName];
					if (levelSelectedUnitId) {
						if (
							formData.orgStructureLevelApprovers &&
							formData.orgStructureLevelApprovers[levelApproversControlName] &&
							this.jobPostSubmitService.canEditApprovers
						) {
							levelsApprovers.push({
								unit_id: levelSelectedUnitId,
								admins: formData.orgStructureLevelApprovers[levelApproversControlName],
							});
						} else {
							const un = level.units.find(unitObject => unitObject._id === levelSelectedUnitId);
							levelsApprovers.push({
								admins: un.approvers.map((hiringManager: Admin) => hiringManager._id),
								unit_id: levelSelectedUnitId,
							});
						}
						if (
							formData.orgStructureLevelHiringManagers &&
							formData.orgStructureLevelHiringManagers[levelApproversControlName] &&
							this.jobPostSubmitService.canEditHiringManagers
						) {
							hiringManagers.push({
								admins: formData.orgStructureLevelHiringManagers[levelApproversControlName],
								unit_id: levelSelectedUnitId,
							});
						} else {
							const un = level.units.find(unitObject => unitObject._id === levelSelectedUnitId);
							hiringManagers.push({
								admins: un.hiring_managers.map((hiringManager: Admin) => hiringManager._id),
								unit_id: levelSelectedUnitId,
							});
						}
					}
				});

				if (this.isFullDetails) {
					if (this.id) {
						this.updateJobPost(formData, levelsApprovers, hiringManagers);
					} else {
						this.createWithFullDetails(formData, levelsApprovers, hiringManagers);
					}
				} else {
					this.createWithBasicDetails(formData, levelsApprovers, hiringManagers);
				}
			}
		}
	}

	yearsOfExperienceValid(): boolean {
		if (!this.form.controls.yearsOfExperienceFrom || !this.form.controls.yearsOfExperienceTo) {
			return true;
		}
		return (
			Number(this.form.get('yearsOfExperienceFrom')?.value) < Number(this.form.get('yearsOfExperienceTo')?.value)
		);
	}

	expectedMonthlySalaryValid(): boolean {
		if (!this.form.controls.expectedMonthlySalaryFrom || !this.form.controls.expectedMonthlySalaryTo) {
			return true;
		}
		return (
			Number(this.form.get('expectedMonthlySalaryFrom')?.value) <
			Number(this.form.get('expectedMonthlySalaryTo')?.value)
		);
	}

	allNominatedCandidatesCVsUploaded(): boolean {
		return this.nominatedCandidatesCVsUploaded.every(cvUploaded => cvUploaded);
	}

	allNominatedCandidatesEmailsUnique(): boolean {
		return this.nominatedCandidatesEmailsUnique.every(emailUnique => emailUnique);
	}

	startAndExpiryDatesValid(): boolean {
		if (!this.form.controls.jobStartDate || !this.form.controls.jobExpiryDate) {
			return true;
		}
		const startDateValue = this.form.controls.jobStartDate.value;
		const expiryDateValue = this.form.controls.jobExpiryDate.value;
		return (
			new Date(startDateValue.year, startDateValue.month, startDateValue.day) <
			new Date(expiryDateValue.year, expiryDateValue.month, expiryDateValue.day)
		);
	}

	createWithFullDetails(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		this.jobPostListService
			.createWithFullDetails(
				this.jobPostSubmitService.fromFormModelToAPIModel(formData, levelsApprovers, hiringManagers) as JobPost,
			)
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('man_power_plan.create_successful'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.doExtraActions().then(() => {
						this.activeModal.close();
						this.loading = false;
					});
				},
				_ => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	createWithBasicDetails(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		this.loading = true;
		this.jobPostListService
			.createWithBasicDetails(
				this.jobPostSubmitService.fromFormModelToAPIModel(formData, levelsApprovers, hiringManagers, true),
			)
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('man_power_plan.create_successful'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.activeModal.close();
				},
				_ => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	updateJobPost(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		this.loading = true;
		this.jobPostListService
			.update(
				this.id,
				this.jobPostSubmitService.fromFormModelToAPIModel(formData, levelsApprovers, hiringManagers) as JobPost,
			)
			.subscribe(
				() => {
					this.toastService.show(this.translateService.instant('man_power_plan.updated_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
					this.jobPostSubmitService.getJobPost(this.id).subscribe(response => {
						this.formInitialValue = this.jobPostSubmitService.fromAPIModelToFormModel(response);
					});
					this.doExtraActions().then(() => {
						this.activeModal.close();
						this.loading = false;
					});
				},
				_ => {
					this.loading = false;
				},
				() => {
					this.loading = false;
				},
			);
	}

	seeFullDetails(): void {
		this.isFullDetails = true;
		this.salaryScaleLevels = this.salaryScaleLevelsCopy;
		// here we need to save the data already entered and bring it up on the full form\
		this.fullDetailsOpened.emit(true);
	}

	doExtraActions(): Promise<any> {
		return new Promise(resolve => {
			// here we need to check if there is additional actions to be done, like approving
			if (this.requestJob) {
				// request job approval
				this.jobPostListService.performAction(this.id, JOB_POST_ITEM_ACTIONS.REQUEST_JOB).subscribe(_ => {
					resolve({});
					this.toastService.show(this.translateService.instant('man_power_plan.request_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});

					setTimeout(() => {
						this.router.navigate(['/admin/man-power-plan']);
					}, REDIRECT_AFTER_TIME);
				});
			} else {
				resolve({});
				setTimeout(() => {
					this.router.navigate(['/admin/man-power-plan']);
				}, REDIRECT_AFTER_TIME);
			}
		});
	}

	goBack(): void {
		this.location.back();
	}
}
