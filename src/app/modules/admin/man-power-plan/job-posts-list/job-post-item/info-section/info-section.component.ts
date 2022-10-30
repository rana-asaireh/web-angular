import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter, ViewChild } from '@angular/core';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { JobPostListService } from '../../job-post-list.service';
// import { ToastService } from '@shared/services/toast/toast.service';
import { EditJobPostEvent, JobPost, Status } from '@shared/models/job-post-item.model';
// import { Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
// import { ReasonForRejectionComponent } from '../../reason-for-rejection/reason-for-rejection.component';
import { FormGroup } from '@angular/forms';
// import { ModalComponent } from '@shared/components/modal/modal.component';
// import { TranslateService } from '@ngx-translate/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
// import { formatDate } from '@angular/common';
// import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
// import { AgencyService } from '../../../../../agency/services/agency.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
// import { ShareWithJobProvidersModalComponent } from '../../share-with-job-providers-modal/share-with-job-providers-modal.component';
// import { ShareJobWithProviderResponseModalComponent } from '../../share-job-with-provider-response-modal/share-job-with-provider-response-modal.component';
// import { ShareJobRequestModel } from '@shared/models/job-posting-service.model';
// import { CloseJobPostModalComponent } from '../../close-job-post-modal/close-job-post-modal.component';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
// import { AddRecruiterModalComponent } from '../add-recruiter-modal/add-recruiter-modal.component';
// import { OrgStructureUnitsService } from 'src/app/modules/admin/org-structure/org-structure-units/services/org-structure-units.service';
import { Admin } from '@shared/models/admin.model';
// import { downloadFile } from '@shared/utilities/download-file';
// import { apiPaths } from '@shared/api-paths';
import { USER_TYPES } from '@shared/constants/users';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
// import { ADMIN_ROLES, FIXED_ROLES_KEYS } from '@shared/constants/roles';
import { InfoSectionCard } from '@shared/models/info-section-card.model';
import { JobApproversModalComponent } from '../job-approvers-modal/job-approvers-modal.component';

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
	@Input() websiteSettings: any = null;
	@Input() form: FormGroup = new FormGroup({});
	@Output() jobPostUpdated = new EventEmitter<any>();
	@Output() editJobPostItem = new EventEmitter<EditJobPostEvent>();
	@Output() selectedUpdated = new EventEmitter<any>();
	@ViewChild('expiryDateModal') expiryDateModal: any;
	cardInfoSchema!: InfoSectionCard;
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
	constructor(
		private jobPostListService: JobPostListService,
		// private toastService: ToastService,
		// private router: Router,
		private modalService: NgbModal,
		// private translate: TranslateService,
		private inputsGenerator: InputsGeneratorService,
		// private agencyService: AgencyService,
		private currentUserService: CurrentUserService, // private orgStructureUnitsService: OrgStructureUnitsService,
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
		this.cardInfoSchema = {
			label: 'man_power_plan.number_of_vacancies',
			value: this.jobPost.basic_details.number_of_vacancies,
		};
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history?.length) {
			this.status = status_history[status_history.length - 1].status;
		}
	}

	init(): void {
		this.getStatus();
		if (this.type === 'job_requisitions' && this.received) {
			this.actions = this.jobPostListService.getReceivedJobActions(this.jobPost as any);
			/* We need to check if the current jobPost is/were published to eleminate the 'approve action'.
				We just need Details action (button).
			*/
			if (
				this.jobPost.latest_status.status.name === JOB_STATUS.PUBLISHED_ACTIVE ||
				this.jobPost.latest_status.status.name === JOB_STATUS.PUBLISHED_CANCELLED ||
				this.jobPost.latest_status.status.name === JOB_STATUS.PUBLISHED_EXPIRED
			) {
				this.actions = this.actions.filter(action => {
					return action.key === JOB_POST_ITEM_ACTIONS.RECEIVE_DETAILS;
				});
			}
		} else {
			this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(this.status?.name);
		}
		this.jobSelected.value = this.isSelected;
		this.form.addControl('jobSelected', this.inputsGenerator.generateFormControl(this.jobSelected));
		this.canAssignRecruiter = this.websiteSettings.can_assign_recruiter;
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

	closeModal(): void {
		this.modalService.dismissAll();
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

	openApproversModal(): void {
		const modalReference = this.modalService.open(JobApproversModalComponent, { centered: true });
		modalReference.componentInstance.jobPost = this.jobPost;
		modalReference.componentInstance.showApproversComponent = true;
	}
}
