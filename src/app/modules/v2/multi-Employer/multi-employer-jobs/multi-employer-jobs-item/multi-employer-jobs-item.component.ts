import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { EMPLOYER_JOBS_ACTIONS } from '@shared/constants/employer';
import { JOB_STATUS } from '@shared/constants/jobs';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { getDifferenceInDays } from '@shared/utilities/dates';
@Component({
	selector: 'hyr-multi-employer-jobs-item',
	templateUrl: './multi-employer-jobs-item.component.html',
	styleUrls: ['./multi-employer-jobs-item.component.scss'],
})
export class MultiEmployerJobsItemComponent implements OnInit {
	@Input() jobPostItem: JobPostGETModel | undefined;
	@Input() currentUserLanguage = '';
	@Output() takeAction = new EventEmitter<any>();
	stats: { [key in string]: number } = {};
	daysToclose = 0;
	JOB_STATUS = JOB_STATUS;
	EMPLOYER_JOBS_ACTIONS = EMPLOYER_JOBS_ACTIONS;

	constructor(private modalService: NgbModal) {}

	ngOnInit(): void {
		this.init();
	}

	init(): void {
		if (this.jobPostItem) {
			const now = new Date();
			if (new Date(this.jobPostItem?.extra_details?.expiry_date) > now) {
				this.daysToclose = getDifferenceInDays(now, new Date(this.jobPostItem?.extra_details?.expiry_date));
			} else {
				this.daysToclose = -1;
			}

			this.stats = this.jobPostItem.stages_clone?.reduce((accStats, item) => {
				return {
					...accStats,
					[item.name.toLowerCase()]: item.applications_count.toString(),
				};
			}, {});
		}
	}

	openRejectModal(): void {
		const modalReference = this.modalService.open(ReasonInputModalComponent);
		modalReference.componentInstance.config = {
			labels: {
				textAreaLabel: 'talent_acquisition.reject_reason',
				confirmButtonLabel: 'talent_acquisition.reject',
				cancelButtonLabel: 'talent_acquisition.cancel',
			},
			validation: {
				required: true,
				min: 10,
				max: 255,
			},
		};
		modalReference.componentInstance.enableNotifyCandidate = false;
		modalReference.result.then(
			(result: { comment: string }) => {
				if (result && this.jobPostItem) {
					this.takeAction.emit({
						jobId: this.jobPostItem._id,
						action: this.EMPLOYER_JOBS_ACTIONS.REJECT_EMPLOYER_JOB,
						reason: result.comment,
					});
				}
			},
			() => {},
		);
	}
}
