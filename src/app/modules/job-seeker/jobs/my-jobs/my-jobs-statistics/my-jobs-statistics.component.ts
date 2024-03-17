import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { TranslatedStatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobsService } from '../../services/jobs.service';

@Component({
	selector: 'hyr-my-jobs-statistics',
	templateUrl: './my-jobs-statistics.component.html',
	styleUrls: ['./my-jobs-statistics.component.scss'],
})
export class MyJobsStatisticsComponent implements OnInit, OnChanges {
	@Input() isMyJobsUpdated = false;
	statistics: TranslatedStatisticsItem[] = [];
	currentUserLanguage = '';

	constructor(private jobsService: JobsService, private currentUserService: CurrentUserService) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.isMyJobsUpdated) {
			this.getStatistics();
		}
	}

	getStatistics(): void {
		this.jobsService.getMyJobsStatistics().subscribe(data => {
			this.statistics = data;
		});
	}
}
