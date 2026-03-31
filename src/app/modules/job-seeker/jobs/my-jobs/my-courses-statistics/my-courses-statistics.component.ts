import { CardStylesObject, TranslatedStatisticsItem } from '@shared/models/my-jobs-statistics.model';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobsService } from '../../services/jobs.service';
import { ActivatedRoute, Params } from '@angular/router';

@Component({
	selector: 'hyr-my-courses-statistics',
	templateUrl: './my-courses-statistics.component.html',
	styleUrls: ['./my-courses-statistics.component.scss'],
})
export class MyCoursesStatisticsComponent implements OnInit, OnChanges {
	@Input() isMyCoursesUpdated = false;
	statistics: TranslatedStatisticsItem[] = [];
	currentUserLanguage = '';
	params: Params = {};

	constructor(
		private jobsService: JobsService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.currentUserLanguage = this.currentUserService.getCurrentLanguage().toUpperCase();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.isMyCoursesUpdated) {
			this.getMyCoursesStatistics({ params: this.params });
		}
	}

	getStatistics(): void {
		this.route.queryParams.subscribe(params => {
			this.params = params;
			this.getMyCoursesStatistics({ params });
		});
	}

	getMyCoursesStatistics({ params }: { params: Params }): void {
		this.jobsService.getMyCoursesStatistics({ params }).subscribe(data => {
			this.statistics = data?.map((statistic: TranslatedStatisticsItem, index) => {
				return this.getStatisticsCardStyle({ statistic, index });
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
