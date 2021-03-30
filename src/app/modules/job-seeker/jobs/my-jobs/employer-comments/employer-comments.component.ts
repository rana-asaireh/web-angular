import { Component, Input, OnInit } from '@angular/core';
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

	constructor(private jobsService: JobsService) {}

	ngOnInit(): void {
		this.loadTeamFeeds(this.applicationId);
	}

	loadTeamFeeds(applicationId: string): void {
		this.jobsService.getTeamFeeds(applicationId).subscribe(data => {
			console.log(data);
			this.feeds = data;
		});
	}
}
