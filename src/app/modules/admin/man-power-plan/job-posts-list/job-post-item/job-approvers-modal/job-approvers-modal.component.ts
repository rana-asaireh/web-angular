import { Component, Input } from '@angular/core';
import { JobPost } from '@shared/models/job-post-item.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-job-approvers-modal',
	templateUrl: './job-approvers-modal.component.html',
	styleUrls: ['./job-approvers-modal.component.scss'],
})
export class JobApproversModalComponent {
	@Input() jobPost!: JobPost;
	@Input() showApproversComponent = false;

	modalSchema: ModalWrapper = {
		title: 'job_seeker.requisition_status',
		isSubmitButtonShown: false,
	};

	constructor() {}
}
