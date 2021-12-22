import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { JobPostListService } from '../../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { JOB_POST_ITEM_ACTIONS, REDIRECT_AFTER_TIME, TOAST_DEFAULT_DELAY, FIXED_ROLES } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ReasonForRejectionComponent } from '../../reason-for-rejection/reason-for-rejection.component';
import { JobAction, JobPost } from '@shared/models/job-post-item.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
@Component({
	selector: 'hyr-job-post-selection',
	templateUrl: './job-post-selection.component.html',
	styleUrls: ['./job-post-selection.component.scss'],
})
export class JobPostSelectionComponent implements OnInit, OnChanges {
	@Input() selectedJobs: string[] = [];
	@Input() totalPages = 0;
	@Input() jobPostList: JobPost[] = [];
	@Input() received = false;
	@Output() selectCurrentPage = new EventEmitter<boolean>();
	@Output() selectAllPagesEvent = new EventEmitter();
	@Output() resetFormData = new EventEmitter();

	form: FormGroup = new FormGroup({});
	actions: JobAction[] = [];
	selectedCount = 0;
	allSelected = false;
	selectFirstPage = new Checkbox({
		key: 'selectFirstPage',
		label: 'man_power_plan.select_first_page',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	selectAllPages = new Checkbox({
		key: 'selectAllPages',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private modalService: NgbModal,
		private translate: TranslateService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.form.addControl('selectFirstPage', this.inputsGenerator.generateFormControl(this.selectFirstPage));
		this.form.addControl('selectAllPages', this.inputsGenerator.generateFormControl(this.selectAllPages));
		this.setJobActions();
		this.setInitSelectionCounter();
	}

	setJobActions(): void {
		// this will show actions depends on job status
		this.actions = this.jobPostListService.receivedJobActions;
		this.actions = this.actions.filter(
			(action: { key: string }) => action.key !== JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
		);
		this.actions.push({
			key: JOB_POST_ITEM_ACTIONS.EXPORT_JOB,
			label: 'man_power_plan.export_selected_jobs',
			labelAll: 'man_power_plan.export_selected_jobs',
			roles: [FIXED_ROLES.recruiter.key],
			confirmationLabel: 'man_power_plan.export_job_post_confirmation',
		});
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.selectedJobs?.currentValue) {
			this.updateSelectionCounter();
		}
	}

	setInitSelectionCounter(): void {
		this.selectedCount = this.jobPostList?.filter(job => job?.jobSelected).length;
	}

	updateSelectionCounter(): void {
		this.selectedCount = this.selectedJobs.length;
		if (!this.selectedCount) {
			this.selectFirstPage.label = 'man_power_plan.select_first_page';
		}
	}

	selectAllPagesMethod(): void {
		this.allSelected = true;
		this.selectAllPagesEvent.emit();
		this.toastService.show(this.translate.instant('man_power_plan.select_all_pages'), {
			classname: 'bg-success text-light',
			delay: REDIRECT_AFTER_TIME,
		});
	}

	performAction(action: JobAction): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			this.openReasonForRejectionModal();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.APPROVE_JOB) {
			this.openActionConfirmationModal(action);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_JOB) {
			this.openActionConfirmationModal(action);
		}
	}

	// preform an action on job post like: approve, publish or cancel
	actionOnJob(action: string, data?: string, params?: any): void {
		let body = {};
		if (action === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			body = { reason: data };
		} else if (action === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			body = { expiry_date: data };
		}

		this.jobPostListService.performBulkAction(this.selectedJobs, action, body, params).subscribe(responses => {
			if (responses.some((response: { message?: string; code?: number }) => response?.code)) {
				const messages = responses.map((response: { message?: string; code?: number }) => response.message);
				this.toastService.show(messages.join(', '), {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			} else {
				this.toastService.show(this.translate.instant('man_power_plan.success'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			}
			this.form?.controls?.selectFirstPage?.setValue(false);
			this.selectFirstPage.value = false;
			this.selectFirstPage.label = 'man_power_plan.select_first_page';
			this.selectedJobs = [];
			this.resetFormData.emit();
		});
	}

	// preform an action on job post like: approve, publish or cancel
	exportActionOnJob(): void {
		this.jobPostListService
			.performBulkExport(this.selectedJobs, JOB_POST_ITEM_ACTIONS.EXPORT_JOB, {
				lang: this.currentUserService.getCurrentLanguage(),
			})
			.subscribe(fileData => {
				const blob = new Blob([fileData], {
					type: 'application/octet-stream',
				});
				downloadFileUsingBlob(`JobPost-review-${new Date().toISOString()}.xlsx`, blob);
			});
	}

	openActionConfirmationModal(action: JobAction): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel + '_multi');
		modalReference.result
			.then(() => {
				if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_JOB) {
					// perform export action on the selected jobs
					this.exportActionOnJob();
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
		modal.result
			.then(() => {
				// save button clicked
				this.actionOnJob(JOB_POST_ITEM_ACTIONS.REJECT_JOB, form.value.reason);
			})
			.catch(() => {});
	}

	checkboxUpdated(event: any): void {
		const checked = event.control.value;
		if (checked && this.selectFirstPage.config) {
			this.selectFirstPage.config.hideTopLabel = true;
			this.selectFirstPage.label = '';
		} else {
			this.selectFirstPage.label = 'man_power_plan.select_first_page';
		}
		this.allSelected = false;
		this.selectFirstPage.value = checked;
		this.updateSelectionCounter();
		this.selectCurrentPage.emit(checked);
	}

	rejectSelected(): void {
		const rejectAction = this.actions.find((action: JobAction) =>
			action.key.includes(JOB_POST_ITEM_ACTIONS.REJECT_JOB),
		);
		if (rejectAction) {
			this.performAction(rejectAction);
		}
	}

	approveSelected(): void {
		const approveAction = this.actions.find((action: JobAction) =>
			action.key.includes(JOB_POST_ITEM_ACTIONS.APPROVE_JOB),
		);
		if (approveAction) {
			this.performAction(approveAction);
		}
	}
}
