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
	@Input() isStatus = false;
	showMore = false;
	statusInfo: any[] = [];

	constructor() {}
	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inputData && this.isStatus) {
			this.styleStatusText();
		}
	}

	ngOnInit(): void {}

	showOrHide(index: number): boolean {
		if (index < this.itemLimit) {
			return true;
		}
		if (this.showMore) {
			return true;
		}
		return false;
	}

	changeDisplay(): void {
		if (this.showMore) {
			this.showMore = false;
		} else {
			this.showMore = true;
		}
	}

	getShowLabel(): string {
		if (this.showMore) {
			return 'settings.man_power_plan_search.show_less';
		}
		return 'settings.man_power_plan_search.show_more';
	}

	showMoreButtonNeeded(): boolean {
		if (this.inputData.length <= this.itemLimit) {
			return false;
		}
		return true;
	}

	styleStatusText(): void {
		for (const status of this.inputData) {
			const arr = status.name.split(' - ');
			if (arr.length === 2) {
				status.name = arr[0] + ' - ';
				if (arr[1] === 'Pending') {
					this.statusInfo.push({ name: arr[1], color: 'text-warning' });
				} else if (arr[1] === 'Approved' || arr[1] === 'Active') {
					this.statusInfo.push({ name: arr[1], color: 'text-success' });
				} else if (arr[1] === 'Rejected' || arr[1] === 'Expired') {
					this.statusInfo.push({ name: arr[1], color: 'text-danger' });
				} else {
					this.statusInfo.push({ name: arr[1], color: 'text-headings opacity-3' });
				}
			}
		}
	}
}
