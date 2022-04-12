import { Component, Input, OnChanges } from '@angular/core';
import { ANALYTICS_BARS_DEFAULT_LIMIT, NUMBER_ROUND_2_DIGITS } from '@shared/constants';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';

@Component({
	selector: 'hyr-analysis-bars',
	templateUrl: './analysis-bars.component.html',
	styleUrls: ['./analysis-bars.component.scss'],
})
export class AnalysisBarsComponent implements OnChanges {
	@Input() analysisItem: any;
	@Input() title = '';
	valuesToPopulate: any;
	limit = ANALYTICS_BARS_DEFAULT_LIMIT;
	defaultListLimit = ANALYTICS_BARS_DEFAULT_LIMIT;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	constructor(private currentUserService: CurrentUserService) {}

	ngOnChanges(): void {
		this.getLimitedValues();
	}

	getLimitedValues(): void {
		this.valuesToPopulate = this.analysisItem.values.slice(0, this.limit);
	}

	showMore(): void {
		this.limit = this.analysisItem?.values.length;
		this.getLimitedValues();
	}

	showLess(): void {
		this.limit = this.defaultListLimit;
		this.getLimitedValues();
	}

	translateField(item: any): string {
		return (
			(item &&
				(item[this.currentUserService.getCurrentLanguage().toUpperCase()]?.job_seeker ||
					item[this.currentUserService.getCurrentLanguage().toUpperCase()]?.job_post ||
					item[this.currentUserService.getCurrentLanguage().toUpperCase()])) ||
			item
		);
	}
}
