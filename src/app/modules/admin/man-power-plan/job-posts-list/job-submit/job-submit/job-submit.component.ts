import { Approver } from '@shared/models/approver.model';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { OrgStructure } from '@shared/models/org-structure';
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
import {
	FIXED_ROLES_KEYS,
	INPUT_BUILDER_TYPES,
	JOB_POST_ITEM_ACTIONS,
	REDIRECT_AFTER_TIME,
	TOAST_DEFAULT_DELAY,
} from '@shared/constants';
import { HiringManager, JobPost, UnitApprover, JobPostGETModel } from '@shared/models/job-post.model';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { Location } from '@angular/common';
import { JobPostSubmitService } from '../job-post-submit.service';
import { UsersService } from 'src/app/modules/admin/users/services/users.service';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { JobExtraFieldsService } from 'src/app/modules/admin/job-extra-fields/service/job-extra-fields.service';
import { JobExtraFieldInput, JobExtraFieldsGroup } from '@shared/models/job-extra_fields.model';
import { yearMonthDay } from '@shared/utilities/dates';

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
	numberOfApplications = 0;
	fixedStages: string[] = [];
	jobExtraFields: JobExtraFieldInput[];
	isSubmitButtonDisabled = false;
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
		private jobExtraFieldsService: JobExtraFieldsService,
	) {
		this.jobExtraFields = [];
	}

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
			this.orgStructureService.getCurrentUserOrgStructures({ deleted: this.id ? 'true' : 'false' }),
			this.orgStructureUnitsService.getAdmins('active', 1000),
			// here we need to load salary scale levels
			this.salaryScaleService.getSalaryScaleLevels(),
			this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.HIRING_MANAGER, [
				{ name: 'limit', value: '1000' },
				{ name: 'status', value: 'active' },
			]),
			this.usersService.getAdminWithRole(FIXED_ROLES_KEYS.RECRUITER, [
				{ name: 'limit', value: '1000' },
				{ name: 'status', value: 'active' },
			]),
			this.jobExtraFieldsService.findOne(),
		]).subscribe(
			([
				currentUserOrgStructures,
				admins,
				salaryScaleStructure,
				hiringManagers,
				recruiters,
				jobExtraFieldsGroup,
			]) => {
				this.orgStructureList = currentUserOrgStructures;
				this.admins = admins;
				this.recruitersList = recruiters;
				this.hiringManagersList = hiringManagers;
				// if id passed, then we are editing job post
				this.salaryScaleLevels = salaryScaleStructure;
				if (this.id) {
					this.isFullDetails = true;
					// here we need to load job post data
					this.jobPostSubmitService.getJobPost(this.id).subscribe((response: JobPostGETModel) => {
						if (this.isCopy) {
							response = this.setupUnitsApproversAndHiringManagers(response);
						}
						this.formInitialValue = this.jobPostSubmitService.fromAPIModelToFormModel(response);
						this.jobHiringManagers = response.basic_details.hiring_managers;
						this.jobApprovers = response.basic_details.approvers;
						this.numberOfApplications = response.applicants_count;
						if (response?.job_extra_fields?.length) {
							this.fillExtraFieldsValuesFromResponse(
								jobExtraFieldsGroup?.job_extra_fields,
								response?.job_extra_fields,
							);
						} else {
							this.jobExtraFields = jobExtraFieldsGroup?.job_extra_fields || [];
						}
					});
				}
			},
		);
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
		this.isSubmitButtonDisabled = true;
		this.form.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.form.valid && this.allNominatedCandidatesEmailsUnique()) {
			if (!this.allNominatedCandidatesCVsUploaded()) {
				this.toastService.show(this.translateService.instant('settings.upload_not_done'), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
				this.isSubmitButtonDisabled = false;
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
						if (
							formData.orgStructureLevelApprovers &&
							formData.orgStructureLevelApprovers[levelApproversControlName]?.length
						) {
							levelsApprovers.push({
								unit_id: levelSelectedUnitId,
								admins: formData.orgStructureLevelApprovers[levelApproversControlName],
							});
						}
						if (
							formData.orgStructureLevelHiringManagers &&
							formData.orgStructureLevelHiringManagers[levelHiringManagersControlName]?.length
						) {
							hiringManagers.push({
								admins: formData.orgStructureLevelHiringManagers[levelHiringManagersControlName],
								unit_id: levelSelectedUnitId,
							});
						}
					}
				});

				if (this.isFullDetails) {
					this.fillExtraFieldsValuesFromForm();
					if (this.id && !this.isCopy) {
						this.updateJobPost(formData, levelsApprovers, hiringManagers, this.jobExtraFields);
					} else {
						this.createWithFullDetails(formData, levelsApprovers, hiringManagers, this.jobExtraFields);
					}
				} else {
					this.createWithFullDetails(formData, levelsApprovers, hiringManagers, this.jobExtraFields);
				}
			}
		} else {
			this.isSubmitButtonDisabled = false;
		}
	}

	allNominatedCandidatesCVsUploaded(): boolean {
		return this.nominatedCandidatesCVsUploaded.every(cvUploaded => cvUploaded);
	}

	allNominatedCandidatesEmailsUnique(): boolean {
		return this.nominatedCandidatesEmailsUnique.every(emailUnique => emailUnique);
	}

	createWithFullDetails(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		jobExtraFields: JobExtraFieldInput[],
	): void {
		formData.stages = formData.stages.filter((stage: string) => this.fixedStages.indexOf(stage) === -1);
		let data = this.jobPostSubmitService.fromFormModelToAPIModel(
			formData,
			levelsApprovers,
			hiringManagers,
			jobExtraFields,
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
					this.isSubmitButtonDisabled = false;
				});
			},
			_ => {
				this.loading = false;
				this.isSubmitButtonDisabled = false;
			},
		);
	}

	createWithBasicDetails(formData: any, levelsApprovers: UnitApprover[], hiringManagers: any[]): void {
		this.loading = true;
		const jobExtraFields: JobExtraFieldInput[] = [];
		this.jobPostListService
			.createWithBasicDetails(
				this.jobPostSubmitService.fromFormModelToAPIModel(
					formData,
					levelsApprovers,
					hiringManagers,
					jobExtraFields,
					true,
				),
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

	updateJobPost(
		formData: any,
		levelsApprovers: UnitApprover[],
		hiringManagers: any[],
		jobExtraFields: JobExtraFieldInput[],
	): void {
		formData.stages = formData.stages.filter((stage: string) => this.fixedStages.indexOf(stage) === -1);
		this.loading = true;
		this.jobPostListService
			.update(
				this.id,
				this.jobPostSubmitService.fromFormModelToAPIModel(
					formData,
					levelsApprovers,
					hiringManagers,
					jobExtraFields,
				) as JobPost,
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
						this.isSubmitButtonDisabled = false;
					});
				},
				_ => {
					this.loading = false;
					this.isSubmitButtonDisabled = false;
				},
				() => {
					this.loading = false;
					this.isSubmitButtonDisabled = false;
				},
			);
	}

	seeFullDetails(): void {
		this.isFullDetails = true;
		// when full details button is clicked => new job post => load website settings
		this.getWebsiteSettings();
		this.jobExtraFieldsService.findOne().subscribe((extraFields: JobExtraFieldsGroup) => {
			this.jobExtraFields = extraFields?.job_extra_fields || [];
		});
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
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	fillExtraFieldsValuesFromForm(): void {
		if (!this.jobExtraFields.length) {
			return;
		}
		const fields: JobExtraFieldInput[] = [];
		const formInputValue: any = this.form.value;
		this.jobExtraFields.forEach(field => {
			// get controlInputValues from form values
			let controlInputValues = formInputValue?.[field.label];
			if (controlInputValues) {
				if (field.type === INPUT_BUILDER_TYPES.DATE) {
					// change time object to String
					controlInputValues = yearMonthDay(controlInputValues);
				}
				// get comments if exists
				const controlCommentInputValue = formInputValue?.[`${field.label}_comment`];
				if (controlCommentInputValue) {
					field.comment = controlCommentInputValue;
				} else {
					field.comment = '';
				}
				// store answer must be Array.
				field.answer = Array.isArray(controlInputValues) ? controlInputValues : [controlInputValues];
				fields.push(field);
			}
		});
		this.jobExtraFields = fields;
	}

	fillExtraFieldsValuesFromResponse(
		jobExtraFieldsSource: JobExtraFieldInput[],
		jobExtraFieldsFromJobPost: JobExtraFieldInput[],
	): void {
		if (!jobExtraFieldsSource?.length) {
			// TBDiscuss: if the extra fields are deleted, it remove the old one.
			this.jobExtraFields = [];
			return;
		}
		jobExtraFieldsSource.forEach((field: JobExtraFieldInput) => {
			// find index from JobPostExtraFields, if field from JobExtraFields is exists
			const index = jobExtraFieldsFromJobPost.findIndex(currentField => currentField.label === field.label);
			if (index > -1) {
				// if exists, fill answered data from jobpost details
				field.answer = jobExtraFieldsFromJobPost[index]?.answer;
				field.comment = jobExtraFieldsFromJobPost[index]?.comment;
				field.options = jobExtraFieldsFromJobPost[index]?.options;
				// if you want more details from JobPostExtraFields you can use this.jobExtraFields({...field, ...jobExtraFieldsFromJobPost[index]})
			}
			this.jobExtraFields.push(field);
		});
	}
}
