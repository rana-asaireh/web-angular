import { Component, Input, OnChanges } from '@angular/core';
import { ANALYTICS_BARS_DEFAULT_LIMIT, NUMBER_ROUND_2_DIGITS } from '@shared/constants/general';

@Component({
	selector: 'hyr-analysis-bars',
	templateUrl: './analysis-bars.component.html',
	styleUrls: ['./analysis-bars.component.scss'],
})
export class AnalysisBarsComponent implements OnChanges {
	@Input() analysisItem: any;
	@Input() total!: number;
	@Input() title = '';
	@Input() itemsRowGap = 'row-gap-1';
	@Input() itemRowGap = '';
	@Input() textBold = false;
	@Input() limit?: number;
	@Input() withPadding = true;
	@Input() withTitle = false;
	@Input() withCheckValuesToPopulate = true;
	@Input() type: 'primary' = 'primary';
	valuesToPopulate: any;
	defaultListLimit = ANALYTICS_BARS_DEFAULT_LIMIT;
	NUMBER_ROUND_2_DIGITS = NUMBER_ROUND_2_DIGITS;

	ngOnChanges(): void {
		this.getLimitedValues();
	}

	// TODO: add type to analysisItem input and generate the data with this type befor  passed it to this Component
	getLimitedValues(): void {
		this.valuesToPopulate = this.withCheckValuesToPopulate
			? this.analysisItem?.buckets || this.analysisItem?.values || this.analysisItem?.common_keywords
			: this.analysisItem;
		if (this.limit) {
			this.valuesToPopulate = this.withCheckValuesToPopulate
				? (this.valuesToPopulate =
						this.analysisItem?.buckets?.slice(0, this.limit) ||
						this.analysisItem?.values?.slice(0, this.limit) ||
						this.analysisItem?.common_keywords?.slice(0, this.limit))
				: this.analysisItem?.slice(0, this.limit);
		}
	}

	showMore(): void {
		this.limit = this.analysisItem?.buckets?.length || this.analysisItem?.values?.length;
		this.getLimitedValues();
	}

	showLess(): void {
		this.limit = this.defaultListLimit;
		this.getLimitedValues();
	}
}
