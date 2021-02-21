import { Component, OnInit, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-job-post-accordion-content',
	templateUrl: './job-post-accordion-content.component.html',
	styleUrls: ['./job-post-accordion-content.component.scss'],
})
export class JobPostAccordionContentComponent implements OnInit, OnChanges {
	@Input() inputData: any;
	@Input() form: FormGroup = new FormGroup({});
	@Input() isStatus = false;
	@Output() filterChanged = new EventEmitter<any>();
	itemLimit = 5;
	checkboxes: Checkbox[] = [];
	showMore = false;
	statusInfo: any[] = [];
	formGroup: FormGroup = new FormGroup({});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inputData) {
			this.init();
		}
	}

	ngOnInit(): void {}

	init(): void {
		this.form.addControl(this.inputData.title, this.formGroup);
		this.generateCheckboxes();
		if (this.isStatus) {
			this.styleStatusText();
		}
	}

	generateCheckboxes(): void {
		const selectAllCheckbox = new Checkbox({
			key: 'selectAll',
			label: '',
			value: false,
			config: {
				hideTopLabel: true,
			},
		});
		this.checkboxes.push(selectAllCheckbox);
		this.formGroup.addControl('selectAll', this.inputsGenerator.generateFormControl(selectAllCheckbox));
		for (const item of this.inputData.children) {
			const checkbox = new Checkbox({
				key: item.id,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.checkboxes.push(checkbox);
			this.formGroup.addControl(item.id, this.inputsGenerator.generateFormControl(checkbox));
		}
	}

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
		return this.inputData.children.length > this.itemLimit;
	}

	styleStatusText(): void {
		for (const status of this.inputData.children) {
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

	checkboxInputUpdated(): void {
		this.filterChanged.emit();
	}
}
