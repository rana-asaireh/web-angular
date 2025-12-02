import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { JobPostListService } from '../../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonForRejectionComponent } from '../../reason-for-rejection/reason-for-rejection.component';
import { JobAction, JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { OrgStructureUnitsService } from 'src/app/modules/admin/org-structure/org-structure-units/services/org-structure-units.service';
import { Unit } from '@shared/models/org-structure';
import { AddRecruiterModalComponent } from '../../job-post-item/add-recruiter-modal/add-recruiter-modal.component';
import { FIXED_ROLES } from '@shared/constants/roles';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';

@Component({
	selector: 'hyr-job-post-selection',
	templateUrl: './job-post-selection.component.html',
	styleUrls: ['./job-post-selection.component.scss'],
})
export class JobPostSelectionComponent implements OnInit, OnChanges {
	@Input() selectedJobs: string[] = [];
	@Input() totalPages = 0;
	@Input() jobPostList: JobPost[] = [];
	@Input() selectedJobPostList: JobPost[] = [];
	@Input() received = false;
	@Input() websiteSettings!: WebsiteSettings;
	@Input() showViewAllJobsCheckbox = false;
	@Output() selectCurrentPage = new EventEmitter<boolean>();
	@Output() selectAllPages = new EventEmitter();
	@Output() dataReseted = new EventEmitter();
	@Input() isCurrentPageSelected = false;
	form: FormGroup = new FormGroup({});
	actions: JobAction[] = [];
	numberOfSelectedPendingJobs = 0;
	isAllPagesSelected = false;
	AssignRecruiterWebSettingEnabled = false;
	currentUserCanAssignRecruiter = false;
	addRecruiterModalRef: NgbModalRef | null = null;
	selectAllJobs = false;

	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: 'man_power_plan.select_current_page',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});

	selectAllPage = new Checkbox({
		key: 'selectAllPage',
		label: 'man_power_plan.select_all_pages',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	hasSelectedItems = false;
	private readonly APPROVE_REJECT_ACTION_KEYS = new Set<string>([
		JOB_POST_ITEM_ACTIONS.APPROVE_JOB,
		JOB_POST_ITEM_ACTIONS.REJECT_JOB,
	]);

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
		private orgStructureUnitsService: OrgStructureUnitsService,
	) {}

	ngOnInit(): void {
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPage', this.inputsGenerator.generateFormControl(this.selectAllPage));
		this.setJobActions();
		this.setInitSelectionCounter();
		this.AssignRecruiterWebSettingEnabled = this.websiteSettings.can_assign_recruiter;
		if (this.AssignRecruiterWebSettingEnabled) {
			this.getCurrentUserOrgStructuresUnit();
		}
		this.getNumberOfSelectedPendingJobs();
	}

	getCurrentUserOrgStructuresUnit(): void {
		this.orgStructureUnitsService
			.getUnitByApprover(this.currentUserService.getUserData().user._id)
			.subscribe(res => {
				this.currentUserCanAssignRecruiter = res.some((unit: Unit) => unit.can_assign_recruiter);
			});
	}

	setJobActions(): void {
		// this will show actions depends on job status
		this.actions = this.jobPostListService.receivedJobActions;
		this.actions = this.actions.filter(
			(action: { key: string }) =>
				![JOB_POST_ITEM_ACTIONS.PUBLISH_JOB, JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS].includes(action.key),
		);
		this.actions.push({
			key: JOB_POST_ITEM_ACTIONS.EXPORT_JOB,
			label: 'man_power_plan.export_selected_jobs',
			labelAll: 'man_power_plan.export_selected_jobs',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.export_job_post_confirmation',
		});
	}
	private getReceivedActionKeys(): Set<string> {
		const receivedActionKeys = new Set<string>();
		this.selectedJobPostList.forEach(jobPost => {
			const actionsForJob = this.jobPostListService.getReceivedJobActions(jobPost);
			actionsForJob.forEach(action => {
				receivedActionKeys.add(action.key);
			});
		});
		return receivedActionKeys;
	}

	reUpdateJobActions({ allVisible }: { allVisible?: boolean }): void {
		if (allVisible) {
			this.actions.forEach(action => (action.isVisible = true));
			return;
		}

		const receivedActionKeys = this.getReceivedActionKeys();
		this.actions.forEach(action => {
			if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_JOB) {
				action.isVisible = true;
			} else {
				action.isVisible = receivedActionKeys.has(action.key);
			}
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.selectedJobs?.currentValue) {
			this.getNumberOfSelectedPendingJobs();
			if (!this.isAllPagesSelected) {
				this.getSelectedJobsList();
				this.reUpdateJobActions({});
			} else {
				this.reUpdateJobActions({ allVisible: true });
			}
			this.checkHasSelectedPendingJobs();
			if (this.numberOfSelectedPendingJobs === 0) {
				this.selectFirstPage.value = false;
				this.selectAllPage.value = false;
			}
			if (changes?.jobPostList?.currentValue) {
				this.checkHasSelectedPendingJobs();
				this.form.patchValue({
					selectFirstPage: false,
					selectAllPage: false,
				});
			}
		}
	}

	setInitSelectionCounter(): void {
		this.numberOfSelectedPendingJobs = this.jobPostList?.filter(job => job?.jobSelected).length;
	}

	getNumberOfSelectedPendingJobs(): void {
		this.numberOfSelectedPendingJobs = this.selectedJobs.length;
		if (!this.numberOfSelectedPendingJobs) {
			this.selectFirstPage.label = 'man_power_plan.select_current_page';
		}
	}

	performAction(action: JobAction): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			this.openReasonForRejectionModal();
		} else if (
			action.key === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ||
			action.key === JOB_POST_ITEM_ACTIONS.EXPORT_JOB
		) {
			if (
				action.key === JOB_POST_ITEM_ACTIONS.APPROVE_JOB &&
				this.AssignRecruiterWebSettingEnabled &&
				(this.currentUserCanAssignRecruiter ||
					this.currentUserService.isSuperAdmin() ||
					this.currentUserService.isSiteEmployer()) &&
				(this.numberOfSelectedPendingJobs || this.selectedJobPostList.length || this.isAllPagesSelected)
			) {
				this.openAddRecruiterModal(action);
				return;
			}
			this.openActionConfirmationModal(action);
		}
	}

	getSelectedJobsList(): void {
		this.selectedJobPostList = this.jobPostListService.getSelectedJobs({
			selectedJobsIds: this.selectedJobs,
			jobPostList: this.jobPostList,
		});
	}

	private buildApproveRejectActionHint(actionKey: string): string {
		const actionLabel = actionKey === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ? 'approve_action' : 'reject_action';
		return this.translate.instant('man_power_plan.perform_action_on_jobs_message_hint', {
			action: this.translate.instant(`man_power_plan.${actionLabel}`),
		});
	}

	openAddRecruiterModal(action: JobAction): void {
		if (this.numberOfSelectedPendingJobs && !this.selectedJobPostList.length && !this.isAllPagesSelected) {
			this.getSelectedJobsList();
		}
		this.addRecruiterModalRef = this.modalService.open(AddRecruiterModalComponent, {
			centered: true,
			backdrop: 'static',
		});
		this.addRecruiterModalRef.componentInstance.jobPostList = this.isAllPagesSelected
			? this.jobPostListService.getSelectedJobs({
					selectedJobsIds: this.selectedJobs,
					jobPostList: this.selectedJobPostList,
			  })
			: this.selectedJobPostList;
		this.addRecruiterModalRef.componentInstance.bulkApprove = true;
		this.addRecruiterModalRef.componentInstance.selectAllJobs = this.isAllPagesSelected;
		this.addRecruiterModalRef.componentInstance.selectedJobs = this.selectedJobs;
		this.addRecruiterModalRef.componentInstance.hint = this.buildApproveRejectActionHint(
			JOB_POST_ITEM_ACTIONS.APPROVE_JOB,
		);
		this.addRecruiterModalRef.result.then(
			(data: any) => {
				if (data?.isSubmitted) {
					this.actionOnJob(action.key);
				}
			},
			() => {},
		);
	}

	private getApproveRejectJobIds(): string[] {
		return this.selectedJobs.filter((jobId: string) => {
			const job = this.selectedJobPostList.find(({ _id }) => _id === jobId);
			if (!job) {
				return;
			}
			const actionsForJob = this.jobPostListService.getReceivedJobActions(job);
			return actionsForJob.some(({ key }) => this.APPROVE_REJECT_ACTION_KEYS.has(key));
		});
	}

	// preform an action on job post like: approve, reject
	actionOnJob(action: string, reason?: string): void {
		let selectedJobIds = [...this.selectedJobs];
		if (this.APPROVE_REJECT_ACTION_KEYS.has(action) && !this.isAllPagesSelected) {
			selectedJobIds = this.getApproveRejectJobIds();
		}
		this.jobPostListService
			.performBulkAction(action, {
				ids: selectedJobIds,
				lang: this.currentUserService.getCurrentLanguage(),
				...(reason && { reason }),
			})
			.subscribe(responses => {
				if (responses.some((response: { message?: string; code?: number }) => response?.code)) {
					const messages = responses.map((response: { message?: string; code?: number }) => response.message);
					this.toastService.show(messages.join(', '), {
						classname: 'bg-danger text-light',
					});
				} else {
					this.toastService.show(this.translate.instant('man_power_plan.success'), {
						classname: 'bg-success text-light',
					});
				}
				this.resetJobSelectionStates();
			});
	}

	// preform an action on job post like: export job to excel
	exportSelectedJobs(): void {
		this.jobPostListService
			.performBulkAction(JOB_POST_ITEM_ACTIONS.EXPORT_JOB, {
				ids: this.selectedJobs,
				lang: this.currentUserService.getCurrentLanguage(),
			})
			.subscribe((fileKey: string) => {
				const fileName = fileKey.split('_').splice(0, 1).join('_');
				downloadFile(apiPaths.files.getFile.replace('{file_key}', fileKey), fileName);
			});
	}

	openActionConfirmationModal(action: JobAction): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.confirmationType = 'submit';
		const isApproveReject = this.APPROVE_REJECT_ACTION_KEYS.has(action.key);
		if (isApproveReject) {
			modalReference.componentInstance.hint = this.buildApproveRejectActionHint(action.key);
		}
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel + '_multi');
		modalReference.result
			.then(() => {
				if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_JOB) {
					// perform export action on the selected jobs
					this.exportSelectedJobs();
				} else {
					// perform action on the selected jobs
					this.actionOnJob(action.key);
				}
			})
			.catch(() => {});
	}

	openReasonForRejectionModal(): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.componentInstance.selectAllJobs = this.isAllPagesSelected;
		modal.componentInstance.jobPostList = this.selectedJobPostList;
		modal.componentInstance.hint = this.buildApproveRejectActionHint(JOB_POST_ITEM_ACTIONS.REJECT_JOB);

		modal.result
			.then(() => {
				// confirm button clicked
				this.actionOnJob(JOB_POST_ITEM_ACTIONS.REJECT_JOB, form.value.reason);
			})
			.catch(() => {});
	}

	checkboxUpdated(event: any): void {
		const checked = event.control.value;
		this.isAllPagesSelected = false;
		this.selectFirstPage.value = checked;
		this.form.controls.selectFirstPage.setValue(checked);
		this.getNumberOfSelectedPendingJobs();
		this.selectCurrentPage.emit(checked);
		this.onSelectFirstPage(checked);
		if (checked) {
			this.form.controls.selectAllPage.setValue(false);
		}
	}

	onSelectFirstPage(event: boolean): void {
		this.selectAllJobs = false;
		this.selectedJobPostList = [];
		this.selectedJobs = [];
		this.jobPostList.forEach((job: JobPost) => {
			if (event && job?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING) {
				this.selectedJobPostList.push(job);
				job.jobSelected = event;
				this.selectedJobs.push(job._id);
			} else {
				job.jobSelected = false;
			}
		});
		if (!event) {
			this.selectedJobs = [];
		}
	}

	selectAllCheckboxUpdated(event: any): void {
		this.checkboxUpdated({ control: { value: false } });
		this.isAllPagesSelected = event.control.value;
		this.selectAllPages.emit(this.isAllPagesSelected);
	}

	checkHasSelectedPendingJobs(): void {
		this.hasSelectedItems =
			(this.isAllPagesSelected && !this.numberOfSelectedPendingJobs) ||
			(!this.isAllPagesSelected && (!!this.selectFirstPage?.value || !!this.numberOfSelectedPendingJobs));
	}

	resetJobSelectionStates(): void {
		this.form?.controls?.selectFirstPage?.setValue(false);
		this.selectFirstPage.value = false;
		this.selectedJobs = [];
		this.isAllPagesSelected = false;
		this.numberOfSelectedPendingJobs = 0;
		this.form?.controls?.selectAllPage?.setValue(false);
		this.dataReseted.emit();
	}
}
