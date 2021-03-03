import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobPost } from '@shared/models/job-post-item.model';
import { User } from '@shared/models/user.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobPostListService } from '../../job-post-list.service';

@Component({
	selector: 'hyr-published-post-item',
	templateUrl: './published-post-item.component.html',
	styleUrls: ['./published-post-item.component.scss'],
})
export class PublishedPostItemComponent implements OnInit {
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Output() editJobPostItem: EventEmitter<any> = new EventEmitter();
	selectCheckbox: any = {};
	admin!: User;
	status = '';

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private toastService: ToastService,
		private jobPostListService: JobPostListService,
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
	}

	loadAdmin(id: string): void {
		this.jobPostListService.getAdminById(id).subscribe(
			(data: any) => {
				this.admin = data;
				console.log(this.admin);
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
}
