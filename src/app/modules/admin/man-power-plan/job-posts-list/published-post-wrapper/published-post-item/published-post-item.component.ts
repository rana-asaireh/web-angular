import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobPost } from '@shared/models/job-post-item.model';
import { User } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobPostListService } from '../../job-post-list.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { JobPostSubmitComponent } from '../../job-post-submit/job-post-submit.component';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions } from '../../job-post-item/info-section/actions';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { formatDate } from '@angular/common';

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
	admin!: User;
	status = '';
	jobPostModalReference: NgbModalRef | null = null;
	id = '';
	actionsObj!: Actions;
	actions: any[] = [];
	expiryDateForm: FormGroup = new FormGroup({});
	expiryDate!: Datepicker;

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private toastService: ToastService,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private router: Router,
		private currentUserService: CurrentUserService,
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
		this.loadAdmin(this.jobPost.created_by);
		this.getStatus();
		this.actions = this.actionsObj.filterActions(this.status);
	}

	loadAdmin(id: string): void {
		this.jobPostListService.getAdminById(id).subscribe(
			(data: any) => {
				this.admin = data;
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	getStatus(): void {
		const status_history = this.jobPost.status_history;
		if (status_history.length !== 0) {
			this.status = status_history[status_history.length - 1].status.name;
		}
	}

	loadJobPost(): void {
		this.jobPostListService.getJobPostById(this.id).subscribe(
			(data: any) => {
				this.jobPost = data as JobPost;
				this.init();
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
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
		this.jobPostListService.performAction(this.jobPost._id, action, { expiry_date: expiryDate }).subscribe(
			() => {
				this.loadJobPost();
			},
			error => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}

	performAction(action: any): void {
		if (action.key === 're_open_job') {
			this.openExpiryDateModal();
		} else {
			this.actOnJob(action.key);
		}
	}

	openExpiryDateModal(): void {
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
		console.log(formatDate(maxDate, 'yyyy-MM-dd', 'en-US'));
		console.log(formatDate(today, 'yyyy-MM-dd', 'en-US'));
		console.log(formatDate(oldExpiryDate, 'yyyy-MM-dd', 'en-US'));
		console.log(minValue);
		this.expiryDateForm = new FormGroup({});
		this.expiryDateForm.addControl('expiryDate', this.inputsGenerator.generateFormControl(this.expiryDate));
	}
}
