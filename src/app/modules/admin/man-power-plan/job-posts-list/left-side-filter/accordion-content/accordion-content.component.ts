import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
	selector: 'hyr-accordion-content',
	templateUrl: './accordion-content.component.html',
	styleUrls: ['./accordion-content.component.scss'],
})
export class AccordionContentComponent implements OnInit, OnChanges {
	itemLimit = 5;
	@Input() inputData: any;
	@Input() form: any;
	@Input() checkboxes: any[] = [];
	items: any[] = [];

	constructor() {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inputData) {
			this.items = this.inputData.data ? this.inputData.data : this.inputData.units;
			// console.log(this.inputData.data);
		}
	}

	ngOnInit(): void {
		console.log(this.inputData.data);
	}

	showOrHide(index: number): boolean {
		if (index < this.itemLimit) {
			return true;
		}
		if (this.inputData.showMore) {
			return true;
		}
		return false;
	}

	changeDisplay(): void {
		if (this.inputData.showMore) {
			this.inputData.showMore = false;
		} else {
			this.inputData.showMore = true;
		}
	}

	getShowLabel(): string {
		if (this.inputData.showMore) {
			return 'settings.man_power_plan_search.show_less';
		}
		return 'settings.man_power_plan_search.show_more';
	}

	showMoreButtonNeeded(): boolean {
		if (this.items.length <= this.itemLimit) {
			return false;
		}
		return true;
	}
}
