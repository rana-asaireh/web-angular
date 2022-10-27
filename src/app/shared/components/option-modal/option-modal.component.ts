import { Component, Input, OnInit } from '@angular/core';
import { JOB_POST_ITEM_ACTIONS, JOB_STATUS } from '@shared/constants/jobs';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';

@Component({
	selector: 'hyr-option-modal',
	templateUrl: './option-modal.component.html',
	styleUrls: ['./option-modal.component.scss'],
})
export class OptionModalComponent implements OnInit {
	modalSchema: ModalWrapper = {
		title: 'options',
		type: 'info',
	};
	@Input() actions: any[] = [];
	@Input() type = '';
	@Input() jobPost!: JobPostGETModel;
	@Input() received = '';
	@Input() status: any;
	@Input() websiteSettings!: WebsiteSettings;
	constructor(private jobPostListService: JobPostListService) {}

	ngOnInit(): void {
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
		this.canShareJob();
	}

	canShareJob(): void {
		const allShareOptionsOff = Object.values(this.websiteSettings?.social_media).every(
			shareOption => shareOption === false,
		);
		if (allShareOptionsOff) {
			this.actions = this.jobPostListService.canShareJob(this.actions);
		}
	}
}
