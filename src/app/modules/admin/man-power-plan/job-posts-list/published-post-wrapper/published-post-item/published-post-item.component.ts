import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { JobPost } from '@shared/models/job-post-item.model';
import { JobPostListService } from '../../job-post-list.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitComponent } from '../../job-post-submit/job-post-submit.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions } from '../../job-post-item/info-section/actions';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { formatDate } from '@angular/common';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { TranslateService } from '@ngx-translate/core';
import { JOB_POST_ITEM_ACTIONS } from '@shared/constants';

@Component({
	selector: 'hyr-published-post-item',
	templateUrl: './published-post-item.component.html',
	styleUrls: ['./published-post-item.component.scss'],
})
export class PublishedPostItemComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@ViewChild('expiryDateModal') expiryDateModal: any;
	selectCheckbox: any = {};
	status = '';
	jobPostModalReference: NgbModalRef | null = null;
	id = '';
	actionsObj!: Actions;
	actions: any[] = [];
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private router: Router,
		private currentUserService: CurrentUserService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		this.actionsObj = new Actions(this.currentUserService);
		this.actionsObj.getActions();
		this.selectCheckbox = new Checkbox({
			key: 'select',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
				classes: 'text-headings fs-14',
			},
		});
		this.form.addControl('select', this.inputsGenerator.generateFormControl(this.selectCheckbox));
		this.id = this.jobPost._id;
		this.init();
	}

	init(): void {
		this.getStatus();
		this.actions = this.actionsObj.filterActions(this.status);
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history.length !== 0) {
			this.status = status_history[status_history.length - 1].status.name;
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
