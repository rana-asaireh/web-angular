import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { AnalysisItem, AnalysisItemValue } from '@shared/models/dashboard-data.model';
import { ANALYTICS_BARS_DEFAULT_LIMIT } from '@shared/constants/general';

@Component({
	selector: 'hyr-funnel-analytics',
	templateUrl: './funnel-analytics.component.html',
	styleUrls: ['./funnel-analytics.component.scss'],
})
export class FunnelAnalyticsComponent implements OnChanges {
	@Input() analysisItem!: AnalysisItem;
	@Input() title = '';
	@Output() barClicked = new EventEmitter<any>();
	noResultsFound = false;
	valuesToPopulate: AnalysisItemValue[] = [];
	limit = ANALYTICS_BARS_DEFAULT_LIMIT;
	defaultListLimit = ANALYTICS_BARS_DEFAULT_LIMIT;
	mainItemsLength = 0;

	constructor(private currentUserService: CurrentUserService, private translateService: TranslateService) {}

	ngOnChanges(): void {
		this.getLimitedValues();

		if (this.analysisItem?.values?.length) {
			this.mainItemsLength = this.analysisItem?.values?.length;
		}
	}

	orderBarsAscending(): void {
		this.valuesToPopulate?.sort((a: any, b: any) => {
			return b.count ? b.count : b.total_applications - a.count ? a.count : a.total_applications;
		});
	}

	translateField(field: AnalysisItemValue): string {
		const currentLang = this.currentUserService.getCurrentLanguage()?.toUpperCase();
		const translation = field.name?.[currentLang];
		let title = translation?.job_seeker || translation?.job_post;
		if (!title) {
			if (field?.name) {
				if (typeof field.name === 'object' && field.name[currentLang]) {
					title = field.name[currentLang].name;
				} else {
					title = field.name;
				}
			} else {
				title = this.translateService.instant(`dashboard.total_count`);
			}
		}

		if (title && field?.percentage) {
			title =
				currentLang === 'EN'
					? `${title} ${field.percentage.toFixed(2)}%`
					: `%${title} ${field.percentage.toFixed(2)}`;
		}
		return title;
	}

	getLimitedValues(): void {
		this.noResultsFound = false;
		this.valuesToPopulate = this.analysisItem?.values.slice(0, this.limit);
		this.orderBarsAscending();

		if (this.valuesToPopulate && !this.valuesToPopulate.length) {
			this.noResultsFound = true;
		}
	}

	showMore(): void {
		this.limit = this.analysisItem?.values.length;
		this.getLimitedValues();
	}

	showLess(): void {
		this.limit = this.defaultListLimit;
		this.getLimitedValues();
	}
}
