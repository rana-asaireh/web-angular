import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../../job-post-list.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitComponent } from '../../job-post-submit/job-post-submit.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { formatDate } from '@angular/common';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { JOB_POST_ITEM_ACTIONS, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ShareToAgencyModalComponent } from '../../../../../agency/share-to-agency-modal/share-to-agency-modal.component';
import { AgencyService } from '../../../../../agency/services/agency.service';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-published-post-item',
	templateUrl: './published-post-item.component.html',
	styleUrls: ['./published-post-item.component.scss'],
})
export class PublishedPostItemComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@Output() reloadJobPost: EventEmitter<JobPost> = new EventEmitter();
	@ViewChild('expiryDateModal') expiryDateModal: any;
	status = '';
	jobPostModalReference: NgbModalRef | null = null;
	shareToAgencyModalReference: NgbModalRef | null = null;
	id = '';
	actions: any[] = [];
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;
	public nominationSectionCollapsed = true;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private router: Router,
		private translate: TranslateService,
		private agencyService: AgencyService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.id = this.jobPost._id;
		this.init();
	}

	init(): void {
		this.getStatus();
		this.actions = this.jobPostListService.filterActionsBasedOnJobPostStatus(this.status);
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history.length !== 0) {
			this.status = status_history[status_history.length - 1].status.name;
		}
		// check for expiry date
		const expiryDate = new Date(this.jobPost.extra_details?.expiry_date || '');
		if (this.jobPost.extra_details?.expiry_date && expiryDate < new Date()) {
			this.status = this.status.split(' - ')[0] + ' - Expired';
		}
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe((data: any) => {
			this.jobPost = data as JobPost;
			this.init();
		});
	}

	openJobPostSubmit(): void {
		this.jobPostModalReference = this.modalService.open(JobPostSubmitComponent, {
			size: 'xl',
			windowClass: 'jop-post-modal',
		});
		// here we need to listen when full details clicked
		this.jobPostModalReference.componentInstance.fullDetailsOpened.subscribe(() => {
			this.makeModalFullWidth();
		});

		this.jobPostModalReference.componentInstance.id = this.id;
		this.jobPostModalReference.componentInstance.isEdit = true;

		if (this.id) {
			this.jobPostModalReference.shown.subscribe(() => {
				this.makeModalFullWidth();
			});
		}

		this.jobPostModalReference.result.then(
			() => {
				this.loadJobPost();
				// clear rout parmas, as the popup is no longer open
				this.clearRouteParameters('jop-post-popup');
			},
			() => {
				// clear rout parmas, as the popup is no longer open
				this.clearRouteParameters('jop-post-popup');
			},
		);
	}

	shareToAgency(): void {
		this.shareToAgencyModalReference = this.modalService.open(ShareToAgencyModalComponent, { centered: true });

		this.shareToAgencyModalReference.result.then((data: any) => {
			this.agencyService.shareJobToAgency(this.id, data.agencies).subscribe(() => {
				this.toastService.show(this.translate.instant('agency.job_shared_successfully'), {
					classname: 'bg-success text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			});
		});
	}

	makeModalFullWidth(): void {
		// i have to do so, there is no way to change modal size after creating it
		const modalWindowElement = document.querySelector('.jop-post-modal')?.querySelector("[role='document']");
		modalWindowElement?.classList.add('modal-w-full');
	}

	clearRouteParameters(params: string): void {
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { [params]: undefined },
			queryParamsHandling: 'merge',
		});
	}

	// preform an action on job post like: approve, publish or cancel
	actOnJob(action: string, expiryDate?: string): void {
		this.jobPostListService.performAction(this.jobPost._id, action, { expiry_date: expiryDate }).subscribe(() => {
			this.loadJobPost();
		});
	}

	showDetails(): void {
		this.router.navigate(['admin/man-power-plan/details', { jobPostId: this.jobPost._id }]);
	}

	performAction(action: any): void {
		if (action.key === JOB_POST_ITEM_ACTIONS.DETAILS) {
			this.showDetails();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.RE_OPEN_JOB) {
			this.openExpiryDateModal(action);
		} else if (action.key === JOB_POST_ITEM_ACTIONS.MODIFY_JOB) {
			this.openJobPostSubmit();
		} else if (action.key === JOB_POST_ITEM_ACTIONS.SHARE_TO_AGENCY) {
			this.shareToAgency();
		} else {
			this.openConfirmation(action);
		}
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
}
