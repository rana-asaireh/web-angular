import { Component, OnInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-job-post-accordion-content',
	templateUrl: './job-post-accordion-content.component.html',
	styleUrls: ['./job-post-accordion-content.component.scss'],
})
export class JobPostAccordionContentComponent implements OnInit, OnChanges {
	itemLimit = 5;
	@Input() inputData: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() checkboxes: Checkbox[] = [];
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

	expandCollabseSection(index: number): boolean {
		if (index < this.itemLimit || this.showMore) {
			return true;
		}
		return false;
	}

	toggleShowMore(): void {
		this.showMore = !this.showMore;
	}

	getShowLabel(): string {
		if (this.showMore) {
			return 'settings.man_power_plan_search.show_less';
		}
		return 'settings.man_power_plan_search.show_more';
	}

	showMoreButtonNeeded(): boolean {
		return this.inputData.length > this.itemLimit;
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
