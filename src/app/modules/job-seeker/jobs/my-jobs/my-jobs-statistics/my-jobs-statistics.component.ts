import { CardStylesObject, TranslatedStatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobsService } from '../../services/jobs.service';
import { ActivatedRoute } from '@angular/router';

@Component({
	selector: 'hyr-my-jobs-statistics',
	templateUrl: './my-jobs-statistics.component.html',
	styleUrls: ['./my-jobs-statistics.component.scss'],
})
export class MyJobsStatisticsComponent implements OnInit, OnChanges {
	@Input() isMyJobsUpdated = false;
	statistics: TranslatedStatisticsItem[] = [];
	currentUserLanguage = '';

	constructor(
		private jobsService: JobsService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.isMyJobsUpdated) {
			this.getStatistics();
		}
	}

	getStatistics(): void {
		this.route.queryParams.subscribe(params => {
			this.jobsService.getMyJobsStatistics({ params }).subscribe(data => {
				this.statistics = data?.map((statistic: TranslatedStatisticsItem, index) => {
					return this.getStatisticsCardStyle({ statistic, index });
				});
			});
		});
	}
	getStatisticsCardStyle(data: { statistic: TranslatedStatisticsItem; index: number }): TranslatedStatisticsItem {
		let styleObject!: CardStylesObject;
		switch (data.index) {
			case 0:
				styleObject = { background: 'bg-purple-100', color: 'text-purple' };
				break;
			case 1:
				styleObject = { background: 'bg-warning-10', color: 'text-warning' };
				break;
			case 2:
				styleObject = { background: 'bg-success-10', color: 'text-success' };
				break;
			case 3:
				styleObject = { background: 'bg-danger-10', color: 'text-danger' };
		}
		return {
			...data.statistic,
			...styleObject,
		};
	}
}
