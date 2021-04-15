import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EditJobPostEvent, JobPost } from '@shared/models/job-post-item.model';
import { OrgStructure } from '@shared/models/org-structure';
import { JobPostListService } from '../job-post-list.service';

@Component({
	selector: 'hyr-job-post-item',
	templateUrl: './job-post-item.component.html',
	styleUrls: ['./job-post-item.component.scss'],
})
export class JobPostItemComponent implements OnInit {
	@Input() type = '';
	@Input() received = false;
	@Input() canUpdate = false;
	@Input() canDelete = false;
	@Input() jobPost!: JobPost;
	@Input() form: FormGroup = new FormGroup({});
	@Input() userOrgStructures: OrgStructure[] = [];
	@Input() websiteSettings: any = null;
	@Output() editJobPostItem: EventEmitter<EditJobPostEvent> = new EventEmitter();
	@Output() deleteJobPostItem: EventEmitter<JobPost> = new EventEmitter();
	@Output() jobPostUpdated = new EventEmitter<any>();
	selectCheckbox: any = {};
	showApproversComponent = true;
	constructor(private inputsGenerator: InputsGeneratorService, private jobPostListService: JobPostListService) {}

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
		if (
			!this.jobPost.basic_details.approvers.length ||
			(this.jobPost.basic_details.approvers.length === 1 &&
				!this.jobPost.basic_details.approvers[0].admins.length)
		) {
			// if there are no approvers set, do not show the approvers component
			this.showApproversComponent = false;
		}
	}

	jobPostUpdate(id: string): void {
		if (!id) {
			this.jobPostUpdated.emit();
			return;
		}
		this.jobPostListService.getJobPostById(id).subscribe(data => {
			this.jobPost = data;
			if (
				!this.jobPost.basic_details.approvers.length ||
				(this.jobPost.basic_details.approvers.length === 1 &&
					!this.jobPost.basic_details.approvers[0].admins.length)
			) {
				// if there are no approvers set, do not show the approvers component
				this.showApproversComponent = false;
			}
		});
	}
}
