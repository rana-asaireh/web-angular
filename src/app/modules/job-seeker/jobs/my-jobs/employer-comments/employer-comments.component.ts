import { Component, Input, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { TeamFeed } from '@shared/models/team-feeds.model';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-employer-comments',
	templateUrl: './employer-comments.component.html',
	styleUrls: ['./employer-comments.component.scss'],
})
export class EmployerCommentsComponent implements OnInit {
	@Input() applicationId = '';
	feeds: TeamFeed[] = [];

	constructor(private jobsService: JobsService, public translateService: TranslateService) {}

	ngOnInit(): void {
		this.loadTeamFeeds(this.applicationId);
	}

	loadTeamFeeds(applicationId: string): void {
		this.jobsService.getTeamFeeds(applicationId).subscribe(data => {
			this.feeds = data;
		});
	}
}
