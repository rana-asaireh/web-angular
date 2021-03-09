import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { JobPost } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { ToastService } from '@shared/services/toast/toast.service';
import { JobPostListService } from '../job-post-list.service';

@Component({
	selector: 'hyr-job-post-item',
	templateUrl: './job-post-item.component.html',
	styleUrls: ['./job-post-item.component.scss'],
})
export class JobPostItemComponent implements OnInit {
	@Input() type = '';
	@Input() received = false;
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Input() userOrgStructures: OrgStructure[] = [];
	@Input() websiteSettings: any = null;
	@Output() editJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@Output() jobPostUpdated = new EventEmitter<any>();
	selectCheckbox: any = {};
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private jobPostListService: JobPostListService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.selectCheckbox = new Checkbox({
			key: this.jobPost._id,
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
				classes: 'text-headings fs-14',
				isCard: false,
			},
		});
		this.form.addControl(this.jobPost._id, this.inputsGenerator.generateFormControl(this.selectCheckbox));
	}

	jobPostUpdate(id: string): void {
		if (!id) {
			this.jobPostUpdated.emit();
			return;
		}
		this.jobPostListService.getJobPostById(id).subscribe(
			data => {
				this.jobPost = data;
			},
			(error: any) => {
				this.toastService.show(error?.error?.message, {
					classname: 'bg-danger text-light',
					delay: TOAST_DEFAULT_DELAY,
				});
			},
		);
	}
}
