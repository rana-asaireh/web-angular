import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { JobPostListService } from '../../job-post-list.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { EditJobPostEvent, JobPost, Status } from '@shared/models/job-post-item.model';
import { Router, ActivatedRoute } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ReasonForRejectionComponent } from '../../reason-for-rejection/reason-for-rejection.component';
import { FormGroup } from '@angular/forms';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { formatDate } from '@angular/common';
import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
import { AgencyService } from '../../../../../agency/services/agency.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ShareWithJobProvidersModalComponent } from '../../share-with-job-providers-modal/share-with-job-providers-modal.component';
import { ShareJobWithProviderResponseModalComponent } from '../../share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
import { CloseJobPostModalComponent } from '../../close-job-post-modal/close-job-post-modal.component';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { AddRecruiterModalComponent } from '../add-recruiter-modal/add-recruiter-modal.component';
import { OrgStructureUnitsService } from 'src/app/modules/admin/org-structure/org-structure-units/services/org-structure-units.service';
import { Admin } from '@shared/models/admin.model';
import { downloadFile } from '@shared/utilities/download-file';
import { USER_TYPES } from '@shared/constants/users';
import { JOBS_TABS, JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { apiPaths } from '@shared/api-paths';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { LocalStorageService } from '@shared/services/local-storage/local-storage.service';

@Component({
	selector: 'hyr-info-section',
	templateUrl: './info-section.component.html',
	styleUrls: ['./info-section.component.scss'],
})
export class InfoSectionComponent implements OnInit, OnChanges {
	@Input() type = '';
	@Input() received = false;
	@Input() showActions = true;
	@Input() jobPost!: JobPost;
	@Input() isSelected = false;
	@Input() websiteSettings: WebsiteSettings | null = null;
	@Input() form: FormGroup = new FormGroup({});
	@Output() jobPostUpdated = new EventEmitter<any>();
	@Output() editJobPostItem = new EventEmitter<EditJobPostEvent>();
	@Output() selectedUpdated = new EventEmitter<any>();
	@ViewChild('expiryDateModal') expiryDateModal: any;
	recruiterStr = '';
	hiringMgrStr = '';
	status!: Status;
	actions: any[] = [];
	currency = '';
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;
	shareToAgencyModalReference: NgbModalRef | null = null;
	addRecruiterModalRef: NgbModalRef | null = null;
	agenciesString = '';
	JOB_STATUS = JOB_STATUS;
	jobSelected: InputBase<string | boolean> = new Checkbox({
		key: 'jobSelected',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
			isSwitch: false,
			switchSize: 'sm',
		},
	});
	currentUserLanguage = '';
	canAssignRecruiter = true;
	isAssignRecruiterEnabled = false;
	approvers: { admins: Admin[]; unit_id: string; _id: string }[] = [];
	document = document;
	JOBS_TABS = JOBS_TABS;
	constructor(
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
		private router: Router,
		private route: ActivatedRoute,
		private modalService: NgbModal,
		private translate: TranslateService,
		private inputsGenerator: InputsGeneratorService,
		private agencyService: AgencyService,
		private currentUserService: CurrentUserService,
		private orgStructureUnitsService: OrgStructureUnitsService,
		private localStorageService: LocalStorageService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (this.jobPost?.latest_status?.status?.name === JOB_STATUS.REQUESTED_PENDING) {
			this.form?.controls?.jobSelected?.setValue(!!changes?.isSelected?.currentValue);
		}
		if (changes.jobPost) {
			this.formatRecruiterStr();
			this.formatHiringMgrStr();
			if (this.currentUserService.getUserType() === USER_TYPES.ADMIN) {
				this.agenciesString = this.getAgenciesString(this.jobPost);
			}
		}
	}

	ngOnInit(): void {
		this.init();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	canOpenAssignRecruitersModal(action: { key: string }): void {
		if (this.approvers.length && this.approvers?.[0]?.unit_id) {
			this.orgStructureUnitsService.getUnit(this.approvers[0].unit_id).subscribe(data => {
				data?.can_assign_recruiter ? this.openAddRecruiterModal(action) : this.openConfirmation(action);
			});
		} else {
			this.openConfirmation(action);
		}
	}

	initApproverArr(): void {
		this.approvers = [];
		this.jobPost.basic_details?.approvers?.forEach((approver: any) => {
			this.approvers.push(approver);
		});
		this.jobPost.basic_details?.final_approvers?.forEach((approver: any) => {
			this.approvers.push(approver);
		});
	}

	init(): void {
		this.getStatus();
		if (this.type === 'job_requisitions' && this.received) {
			this.actions = this.jobPostListService.getReceivedJobActions(this.jobPost as any);
			/* We need to check if the current jobPost is/were published to eleminate the 'approve action'.
				We just need Details action (button).
			*/
			if (
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_ACTIVE ||
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_CANCELLED ||
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_CLOSED ||
				this.jobPost?.latest_status?.status?.name === JOB_STATUS.PUBLISHED_EXPIRED
			) {
				this.actions = this.actions.filter(action => {
					return action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS;
				});
			}
		} else {
			if (
				!this.status &&
				this.jobPost?.suggested_by?._id &&
				!this.jobPost?.created_by?.type &&
				this.websiteSettings?.hiring_manager_suggesting_job
			) {
				this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(JOB_STATUS.SUGGESTED_JOB);
			} else {
				this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(
					this.status?.name,
					this.jobPost,
				);
			}
			this.canPublishJob();
		}
		if (this.websiteSettings?.multi_employer_enabled) {
			this.actions = this.actions.filter(action => {
				if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
					return this.jobPost?.site_manager_approval?.status?.status?.name === JOB_STATUS.REQUESTED_APPROVED;
				}
				return action.key !== JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY;
			});
		}

		this.canShareJob();
		this.jobSelected.value = this.isSelected;
		this.form.addControl('jobSelected', this.inputsGenerator.generateFormControl(this.jobSelected));
		this.canAssignRecruiter = !!this.websiteSettings?.can_assign_recruiter;
	}

	formatRecruiterStr(): void {
		const fullNamePipe = new FullNamePipe();
		const arr =
			this?.jobPost?.basic_details?.recruiters?.map((rec: any) => {
				return fullNamePipe.transform(rec as any);
			}) || [];
		this.recruiterStr = arr.join(', ');
	}

	formatHiringMgrStr(): void {
		const arr = [];
		const fullNamePipe = new FullNamePipe();
		for (const mgr of this.jobPost.basic_details.hiring_managers) {
			for (const admin of mgr.admins) {
				const adminSt = fullNamePipe.transform(admin as any);
				if (arr.indexOf(adminSt) === -1) {
					arr.push(adminSt);
				}
			}
		}
		this.hiringMgrStr = arr.join(', ');
	}

	// preform an action on job post like: approve, publish or cancel
	actOnJob(action: string, data?: string, params?: { send_email: string }): void {
		let body = {};
		if (action === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			body = { reason: data };
		} else if (action === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			body = { expiry_date: data };
		}
		this.jobPostListService.performAction(this.jobPost._id, action, body, params).subscribe(res => {
			this.jobPost = res;
			if (
				action === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB ||
				action === JOB_POST_ITEM_ACTIONS.APPROVE_JOB ||
				action === JOB_POST_ITEM_ACTIONS.REJECT_JOB
			) {
				this.jobPostUpdated.emit();
			} else {
				this.jobPostUpdated.emit(res._id);
			}
			this.init();
			this.toastService.show(this.translate.instant('man_power_plan.success'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}
	openJobPostSubmit(): void {
		this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`]);
	}
	jobRequisitionsSentShowDetails(): void {
		const queryParams = this.route.snapshot.queryParams;
		this.localStorageService.setLocalStorageItem('path', location.pathname);
		this.localStorageService.setLocalStorageItem('queryParams', JSON.stringify(queryParams));
		this.router.navigate(['admin/man-power-plan/details', { jobPostId: this.jobPost._id }]);
	}

	jobRequisitionsReceivedShowDetails(): void {
		this.router.navigate([`jobs/details/${this.jobPost._id}`]);
	}
	performAction(action: { key: string }): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			if (
				this.websiteSettings?.show_full_job_details &&
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.HIRING_MANAGER)
			) {
				this.openJobPostSubmit();
			} else {
				this.jobRequisitionsSentShowDetails();
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS) {
			this.jobRequisitionsReceivedShowDetails();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY) {
			this.shareToAgency();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.REQUEST_JOB) {
			this.editJobPostItem.emit({
				jobPost: this.jobPost,
				requestJob: true,
			});
		} else if (action.key === JOB_POST_ITEM_ACTIONS.REJECT_JOB) {
			this.openReasonForRejectionModal();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			this.openExpiryDateModal(action);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.COPY_JOB_POST) {
			this.jobPostListService.copyJobPostAction(this.jobPost._id);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_WITH_JOB_PROVIDER) {
			this.shareWithJobProvider();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CLOSE_JOB) {
			this.openCloseJobPostModal();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.APPROVE_JOB) {
			if (this.canAssignRecruiter) {
				this.initApproverArr();
				this.canOpenAssignRecruitersModal(action);
			} else {
				this.openConfirmation(action);
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.EXPORT_APPLICATIONS) {
			this.exportApplications();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT) {
			this.generateReport();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.GENERATE_REPORT) {
			this.generateReport();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB) {
			if (
				this.currentUserService.isSuperAdmin() ||
				this.currentUserService.isSiteEmployer() ||
				this.currentUserService.hasFixedRole(FIXED_ROLES_KEYS.RECRUITER) ||
				this.currentUserService.hasPermission(ADMIN_ROLES.JOB_POST_PUBLISH)
			) {
				this.router.navigate([`/admin/man-power-plan/edit-vacancy/${this.jobPost._id}`], {
					queryParams: { publish: true },
				});
			} else {
				this.openConfirmation(action);
			}
		} else if (action.key === JOB_POST_ITEM_ACTIONS.CONVERT_JOB) {
			this.router.navigate([`/admin/man-power-plan/suggest-vacancy/${this.jobPost._id}`]);
		} else {
			this.openConfirmation(action);
		}
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	openAddRecruiterModal(action: { key: string }): void {
		this.addRecruiterModalRef = this.modalService.open(AddRecruiterModalComponent, { centered: true });
		this.addRecruiterModalRef.componentInstance.orgStructureId = this.jobPost.basic_details.org_structure._id;
		this.addRecruiterModalRef.componentInstance.jobPostId = this.jobPost._id;
		this.addRecruiterModalRef.componentInstance.jobPost = this.jobPost;
		this.addRecruiterModalRef.result.then(
			(data: number) => {
				if (data === 1) {
					this.actOnJob(action.key);
				}
			},
			() => {},
		);
	}

	shareToAgency(): void {
		this.shareToAgencyModalReference = this.modalService.open(ShareToAgencyModalComponent, { centered: true });
		this.shareToAgencyModalReference.componentInstance.jobPostId = this.jobPost._id;
		this.shareToAgencyModalReference.result
			.then((data: any) => {
				this.agencyService.shareJobToAgency(this.jobPost._id, data.agencies).subscribe(() => {
					this.toastService.show(this.translate.instant('agency.job_shared_successfully'), {
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					});
				});
			})
			.catch(() => {});
	}

	shareWithJobProvider(): void {
		const modalReference = this.modalService.open(ShareWithJobProvidersModalComponent, { centered: true });
		modalReference.componentInstance.jobPostId = this.jobPost._id;
		modalReference.componentInstance.jobExternalShares = this.jobPost.external_shares;
		modalReference.result.then(
			responses => {
				this.openShareWithJobProviderResponseModal(responses);
			},
			() => {},
		);
	}

	generateReport(): void {
		this.jobPostListService.generateJobReport(this.jobPost._id).subscribe((data: { file_key: string }) => {
			downloadFile(apiPaths.files.getFile.replace('{file_key}', data.file_key), data.file_key);
		});
	}

	openCloseJobPostModal(): void {
		const modalReference = this.modalService.open(CloseJobPostModalComponent);
		modalReference.result.then(
			sendEmail => {
				// perform action on job
				this.actOnJob(JOB_POST_ITEM_ACTIONS.CLOSE_JOB, undefined, { send_email: sendEmail });
			},
			() => {},
		);
	}

	openShareWithJobProviderResponseModal(responses: ShareJobRequestModel[]): void {
		const modalReference = this.modalService.open(ShareJobWithProviderResponseModalComponent, {
			centered: true,
			scrollable: true,
			windowClass: 'modal-dialog-scrollable',
		});
		modalReference.componentInstance.responses = responses;
		modalReference.result.then(
			() => {
				this.jobPostUpdated.emit();
			},
			() => {
				this.jobPostUpdated.emit();
			},
		);
	}

	openExpiryDateModal(action: any): void {
		const today = new Date();
		const expiryDate = new Date(this.jobPost.extra_details?.expiry_date || '');
		if (today < expiryDate) {
			// if the job is not expired yet open it, else open expiry date modal
			this.openConfirmation(action);
			return;
		}
		this.initExpiryDateForm();
		this.modalService.open(this.expiryDateModal, { ariaLabelledBy: 'modal-basic-title' }).result.then(
			() => {
				const value = this.expiryDateForm.value.expiryDate;
				const date = new Date(value.year, value.month - 1, value.day);
				const formattedDate = formatDate(date, 'yyyy-MM-dd', 'en-US');
				this.actOnJob('re_open_job', formattedDate);
			},
			() => {},
		);
	}

	initExpiryDateForm(): void {
		const oldExpiryDate = new Date(this.jobPost.extra_details?.expiry_date || '');
		const today = new Date();
		let maxDate: any;
		const minValue: any = {};
		if (oldExpiryDate > today) {
			maxDate = oldExpiryDate;
		} else {
			maxDate = today;
		}
		maxDate.setDate(maxDate.getDate() + 1);
		minValue.day = maxDate.getDate();
		minValue.month = maxDate.getMonth() + 1;
		minValue.year = maxDate.getFullYear();
		this.expiryDate = new Datepicker({
			key: 'expiryDate',
			label: '',
			value: minValue,
			placeholder: '',
			validation: { required: true, min: minValue },
			config: {
				hideTopLabel: true,
			},
		});
		this.expiryDateForm = new FormGroup({});
		this.expiryDateForm.addControl('expiryDate', this.inputsGenerator.generateFormControl(this.expiryDate));
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}

	openReasonForRejectionModal(): void {
		const form = new FormGroup({});
		const modal = this.modalService.open(ReasonForRejectionComponent, { centered: true });
		modal.componentInstance.form = form;
		modal.result
			.then(() => {
				// save button clicked
				this.actOnJob(JOB_POST_ITEM_ACTIONS.REJECT_JOB, form.value.reason);
			})
			.catch(() => {});
	}

	exportApplications(): void {
		const params = {
			job_post: this.jobPost._id,
		};
		this.jobPostListService.exportApplications(params).subscribe((data: { file_key: string }) => {
			const fileName = data.file_key.split('_').splice(-1).join('_');
			downloadFile(apiPaths.files.getFile.replace('{file_key}', data.file_key), fileName);
		});
	}

	openConfirmation(action: any): void {
		const modalReference = this.modalService.open(ModalComponent, { ariaLabelledBy: 'modal-basic-title' });
		modalReference.componentInstance.body = this.translate.instant(action.confirmationLabel);
		modalReference.result
			.then(() => {
				// perform action on job
				this.actOnJob(action.key);
			})
			.catch(() => {});
	}

	getAgenciesString(jobPost: JobPost): string {
		const arr: string[] = [];
		jobPost.shared_with?.forEach(agency => {
			arr.push(agency.agency?.name || '');
		});
		return arr.join(', ');
	}

	checkboxUpdated(): void {
		this.selectedUpdated.emit(this.jobPost._id);
	}

	canShareJob(): void {
		const allShareOptionsOff = Object.values((this.websiteSettings as WebsiteSettings).social_media).every(
			shareOption => shareOption === false,
		);
		if (allShareOptionsOff) {
			this.actions = this.jobPostListService.canShareJob(this.actions);
		}
	}

	canPublishJob(): void {
		if (this.type === JOBS_TABS.BUDGETED_VACANCIES) {
			const publishActionIndex = this.actions.findIndex(
				action => action.key === JOB_POST_ITEM_ACTIONS.PUBLISH_JOB,
			);
			if (publishActionIndex > -1) {
				this.actions.splice(publishActionIndex, 1);
			}
		}
	}
}
