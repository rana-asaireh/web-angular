import { Component, Input, OnInit } from '@angular/core';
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

@Component({
	selector: 'hyr-published-post-item',
	templateUrl: './published-post-item.component.html',
	styleUrls: ['./published-post-item.component.scss'],
})
export class PublishedPostItemComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	selectCheckbox: any = {};
	admin!: User;
	status = '';
	jobPostModalReference: NgbModalRef | null = null;
	id = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private toastService: ToastService,
		private jobPostListService: JobPostListService,
		private modalService: NgbModal,
		private route: ActivatedRoute,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.selectCheckbox = new Checkbox({
			key: 'select',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
				classes: 'text-headings fs-14',
				isCard: false,
			},
		});
		this.form.addControl('select', this.inputsGenerator.generateFormControl(this.selectCheckbox));
		this.loadAdmin(this.jobPost.created_by);
		this.getStatus();
		this.id = this.jobPost._id;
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
		this.router.navigate([], {
			relativeTo: this.route,
			queryParams: { 'jop-post-popup': true, 'jop-post-id': this.id },
			queryParamsHandling: 'merge',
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
}
