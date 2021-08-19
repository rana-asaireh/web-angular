import { Approver } from '@shared/models/approver.model';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OrgStructure, Unit } from '@shared/models/org-structure';
import { AdminsList } from '@shared/models/admin.model';
import { ScaleLevel } from '@shared/models/salary-scale';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { JobPostListService } from '../../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { OrgStructureService } from '../../../../org-structure/service/org-structure.service';
import { OrgStructureUnitsService } from '../../../../org-structure/org-structure-units/services/org-structure-units.service';
import { SalaryScaleService } from '../../../../offer-settings/salary-scale/service/salary-scale.service';
import { TranslateService } from '@ngx-translate/core';
import { combineLatest } from 'rxjs';
import { FIXED_ROLES_KEYS, JOB_POST_ITEM_ACTIONS, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { HiringManager, JobPost, UnitApprover, JobPostGETModel } from '@shared/models/job-post.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { JobPostSubmitService } from '../job-post-submit.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';

@Component({
	selector: 'hyr-job-submit',
	templateUrl: './job-submit.component.html',
	styleUrls: ['./job-submit.component.scss'],
})
export class JobSubmitComponent implements OnInit {
	@Input() id = '';
	@Input() formInitialValue: any = null;
	@Input() isEdit = false;
	requestJob = false;
	isFullDetails = false;
	form: FormGroup = new FormGroup({});
	orgStructureList: OrgStructure[] = [];
	loading = false;
	admins: AdminsList | null = null;
	recruitersList: AdminsList | null = null;
	hiringManagersList: AdminsList | null = null;
	salaryScaleLevels: ScaleLevel[] = [];
	nominatedCandidatesCVsUploaded: boolean[] = [];
	nominatedCandidatesEmailsUnique: boolean[] = [];
	jobHiringManagers: HiringManager[] | undefined;
	jobApprovers: Approver[] | undefined;
	websiteSettings!: WebsiteSettings;
	isCopy = false;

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
		private usersService: UsersService,
		private websiteSettingsService: WebsiteSettingsService,
	) {}

	ngOnInit(): void {
		this.isCopy = this.activatedRoute?.snapshot?.queryParams?.copy_type;
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			this.id = params.get('id') as string;
			if (this.id) {
				this.activatedRoute.queryParams.subscribe(queryStrings => {
					this.requestJob = queryStrings.requestJob !== 'false' && queryStrings.requestJob !== undefined;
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
			this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER),
			this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER),
		]).subscribe(([currentUserOrgStructures, admins, salaryScaleStructure, hiringManagers, recruiters]) => {
			this.orgStructureList = currentUserOrgStructures;
			this.admins = admins;
			this.recruitersList = recruiters;
			this.hiringManagersList = hiringManagers;
			// if id passed, then we are editing job post
			this.salaryScaleLevels = salaryScaleStructure;
			if (this.id) {
				this.isFullDetails = true;
				// here we need to load job post data
				this.jobPostSubmitService.getJobPost(this.id).subscribe(response => {
					if (this.isCopy) {
						response = this.setupUnitsApproversAndHiringManagers(response);
					}
					this.formInitialValue = this.jobPostSubmitService.fromAPIModelToFormModel(response);
					this.jobHiringManagers = response.basic_details.hiring_managers;
					this.jobApprovers = response.basic_details.approvers;
				});
			}
		});
	}

	// setup default unit approvers and hiring managers in case of copying a job post by manipulating job post details response
	setupUnitsApproversAndHiringManagers(response: JobPostGETModel): JobPostGETModel {
		return {
			...response,
			basic_details: {
				...response.basic_details,
				approvers: response.basic_details?.approvers?.map((approver, index) => {
					return {
						...approver,
						admins: response.basic_details?.org_structure_units[index]?.approvers?.map(unitApprover => {
							return {
								_id: unitApprover,
							};
						}),
					};
				}) as Approver[],
				hiring_managers: response.basic_details?.hiring_managers?.map((hiringManager, index) => {
					return {
						...hiringManager,
						admins: response.basic_details?.org_structure_units[index]?.hiring_managers?.map(
							unitHiringManager => {
								return {
									_id: unitHiringManager,
								};
							},
						),
					};
				}),
			},
		};
	}

	submitJobForm(): void {
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.form.valid && this.allNominatedCandidatesEmailsUnique()) {
			if (!this.allNominatedCandidatesCVsUploaded()) {
				this.toastService.show(this.translateService.instant('settings.upload_not_done'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				return;
			}
			const formData = this.form.getRawValue();
			const orgStructure = this.orgStructureList?.find(org => {
				return formData.orgStructure === org._id;
			});
			if (orgStructure) {
				const levelsApprovers: UnitApprover[] = [];
				const hiringManagers: any[] = [];
				orgStructure.levels.forEach(level => {
					const levelHiringManagersControlName = this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevelHiringManagers',
						level,
					);
					const levelApproversControlName = this.jobPostSubmitService.getLevelControlName(
						'orgStructureLevelApprovers',
						level,
					);
					const levelControlName = this.jobPostSubmitService.getLevelControlName('orgStructureLevels', level);
					const levelSelectedUnitId = formData.orgStructureLevels[levelControlName];
					if (levelSelectedUnitId) {
						if (this.jobPostSubmitService.canEditApprovers) {
							if (
								formData.orgStructureLevelApprovers &&
								formData.orgStructureLevelApprovers[levelApproversControlName]?.length &&
								this.jobPostSubmitService.canEditApprovers
							) {
								levelsApprovers.push({
									unit_id: levelSelectedUnitId,
									admins: formData.orgStructureLevelApprovers[levelApproversControlName],
								});
							}
							if (
								formData.orgStructureLevelHiringManagers &&
								formData.orgStructureLevelHiringManagers[levelHiringManagersControlName]?.length &&
								this.jobPostSubmitService.canEditHiringManagers
							) {
								hiringManagers.push({
									admins: formData.orgStructureLevelHiringManagers[levelHiringManagersControlName],
									unit_id: levelSelectedUnitId,
								});
							}
						} else {
							// if he can not edit hiring managers or approvers, we need to set the default ones or keep the old ones if already saved
							if (this.id) {
								levelsApprovers.push({
									admins: [
										...(this.formInitialValue?.levelsApproversItem
											?.find((unit: any) => unit?.unit_id === levelSelectedUnitId)
											?.admins?.map((admin: any) => admin?._id) || []),
									],
									unit_id: levelSelectedUnitId,
								});
								hiringManagers.push({
									unit_id: levelSelectedUnitId,
									admins: [
										...(this.formInitialValue?.hiringManagersItem
											?.find((unit: any) => unit?.unit_id === levelSelectedUnitId)
											?.admins?.map((admin: any) => admin?._id) || []),
									],
								});
							} else {
								const unit = (level.units as Array<Unit>).find(u => {
									return u._id === levelSelectedUnitId;
								});
								levelsApprovers.push({
									unit_id: levelSelectedUnitId,
									admins: [...(unit?.approvers?.map(approver => approver._id) || [])],
								});
								hiringManagers.push({
									unit_id: levelSelectedUnitId,
									admins: [...(unit?.hiring_managers?.map(hiringManager => hiringManager._id) || [])],
								});
							}
						}
					}
				});

				if (this.isFullDetails) {
					if (this.id && !this.isCopy) {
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

	allNominatedCandidatesCVsUploaded(): boolean {
		return this.nominatedCandidatesCVsUploaded.every(cvUploaded => cvUploaded);
	}

	allNominatedCandidatesEmailsUnique(): boolean {
		return this.nominatedCandidatesEmailsUnique.every(emailUnique => emailUnique);
	}

	createWithFullDetails(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		let data = this.jobPostSubmitService.fromFormModelToAPIModel(
			formData,
			levelsApprovers,
			hiringManagers,
		) as JobPost;
		const copyJobObject = this.activatedRoute?.snapshot?.queryParams || {};
		data = {
			...data,
			...copyJobObject,
		};
		this.jobPostListService.createWithFullDetails(data).subscribe(
			() => {
				this.toastService.show(
					this.translateService.instant(
						this.isCopy ? 'man_power_plan.copy_job_success' : 'man_power_plan.create_successful',
					),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
				this.doExtraActions().then(() => {
					this.activeModal.close();
					this.loading = false;
				});
			},
			_ => {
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
					setTimeout(() => {
						this.router.navigate(['/admin/man-power-plan']);
					}, REDIRECT_AFTER_TIME);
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
		// when full details button is clicked => new job post => load website settings
		this.getWebsiteSettings();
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

	isFullDetailsChanged(isFullDetails: boolean): void {
		this.isFullDetails = isFullDetails;
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.getWebsiteSettings().subscribe(data => {
			this.websiteSettings = data;
		});
	}
}
