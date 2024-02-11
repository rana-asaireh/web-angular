import { Component, OnInit } from '@angular/core';
import { TranslatedStatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-my-jobs-statistics',
	templateUrl: './my-jobs-statistics.component.html',
	styleUrls: ['./my-jobs-statistics.component.scss'],
})
export class MyJobsStatisticsComponent implements OnInit {
	statistics: TranslatedStatisticsItem[] = [];
	currentUserLanguage = '';

	constructor(private jobsService: JobsService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.getStatistics();
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.initTrigger();
	}

	initTrigger() {
		this.jobsService.statisticsUpdated$.subscribe(() => {
			this.getStatistics();
		});
	}

	getStatistics(): void {
		this.jobsService.getMyJobsStatistics().subscribe(data => {
			this.statistics = data;
		});
	}
}
