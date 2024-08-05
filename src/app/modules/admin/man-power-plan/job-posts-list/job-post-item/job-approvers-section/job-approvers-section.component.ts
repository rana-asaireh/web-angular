import { Component, Input } from '@angular/core';
import { JobPost } from '@shared/models/job-post-item.model';

@Component({
	selector: 'hyr-job-approvers-section',
	templateUrl: './job-approvers-section.component.html',
	styleUrls: ['./job-approvers-section.component.scss'],
})
export class JobApproversSectionComponent {
	@Input() jobPost!: JobPost;
	@Input() showApproversComponent = false;
	@Input() showExtraApprovers = true;
	@Input() alignment: 'justify-content-start' | 'justify-content-end' = 'justify-content-end';
	@Input() hideTopLabel = false;

	constructor() {}
}
