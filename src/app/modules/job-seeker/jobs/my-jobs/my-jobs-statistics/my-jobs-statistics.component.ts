import { Component, OnInit } from '@angular/core';
import { StatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-my-jobs-statistics',
	templateUrl: './my-jobs-statistics.component.html',
	styleUrls: ['./my-jobs-statistics.component.scss'],
})
export class MyJobsStatisticsComponent implements OnInit {
	statistics: StatisticsItem[] = [];

	constructor(private jobsService: JobsService) {}

	ngOnInit(): void {
		this.getStatistics();
	}

	getStatistics(): void {
		this.jobsService.getMyJobsStatistics().subscribe(data => {
			this.statistics = data;
		});
	}
}
