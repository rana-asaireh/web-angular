import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EMPLOYER_ACTIONS } from '@shared/constants/employer';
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
	buttonType = '';
	action = '';
	label = '';
	stats: { [key in string]: number } = {};
	daysToclose = 0;

	ngOnInit(): void {
		this.init();
	}

	init(): void {
		this.buttonType = this.jobPostItem ? 'btn-primary' : 'btn-outline-primary';
		this.action = this.jobPostItem ? EMPLOYER_ACTIONS.ACTIVATE_EMPLOYER : EMPLOYER_ACTIONS.DEACTIVATE_EMPLOYER;
		this.label = this.jobPostItem ? 'multi_employer.activate' : 'multi_employer.deactivate';
		if (this.jobPostItem) {
			const now = new Date();
			if (new Date(this.jobPostItem.extra_details.expiry_date) > now) {
				this.daysToclose = getDifferenceInDays(now, new Date(this.jobPostItem.extra_details.expiry_date));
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
}
