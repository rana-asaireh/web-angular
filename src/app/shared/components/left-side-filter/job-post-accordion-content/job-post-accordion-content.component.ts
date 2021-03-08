import { Component, OnInit, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-job-post-accordion-content',
	templateUrl: './job-post-accordion-content.component.html',
	styleUrls: ['./job-post-accordion-content.component.scss'],
})
export class JobPostAccordionContentComponent implements OnInit, OnChanges {
	@Input() inputData: any;
	@Input() form: FormGroup = new FormGroup({});
	formGroup: FormGroup = new FormGroup({});
	@Input() isStatus = false;
	@Input() searchTerm = '';
	@Output() filterChanged = new EventEmitter<any>();
	sendDateTo = true;
	itemLimit = 5;
	checkboxes: Checkbox[] = [];
	showMore = false;
	statusInfo: any[] = [];
	dateFrom = new Datepicker({
		key: 'dateFrom',
		label: 'settings.man_power_plan_search.from',
		config: {
			hideTopLabel: true,
			classes: '',
		},
	});
	dateTo = new Datepicker({
		key: 'dateTo',
		label: 'settings.man_power_plan_search.to',
		validation: {},
		config: {
			hideTopLabel: true,
			classes: '',
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.inputData || changes.searchTerm) {
			this.init();
		}
	}

	ngOnInit(): void {}

	init(): void {
		this.sendDateTo = true;
		this.checkboxes = [];
		this.showMore = false;
		this.statusInfo = [];
		this.formGroup = new FormGroup({});
		this.form.addControl(this.inputData.key, this.formGroup);
		if (this.inputData.isDateRange) {
			this.formGroup.addControl('dateFrom', this.inputsGenerator.generateFormControl(this.dateFrom));
			this.formGroup.addControl('dateTo', this.inputsGenerator.generateFormControl(this.dateTo));
			return;
		}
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
			console.log(item);
			const checkbox = new Checkbox({
				key: item.id,
				label: '',
				value: false,
				config: {
					hideTopLabel: true,
				},
			});
			this.checkboxes.push(checkbox);
			// TODO:: i don't know why we have formGroup and form i think we should have one formGroup as Input
			this.formGroup.addControl(item.id, this.inputsGenerator.generateFormControl(checkbox));
		}

		console.log(this.checkboxes);
	}

	expandCollapsedSection(index: number): boolean {
		console.log(this.formGroup);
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

	checkboxInputUpdated($event: any): void {
		this.filterChanged.emit($event);
		console.log($event);
	}

	dateFromUpdated(event: any): void {
		this.dateTo.validation = { min: event };
		this.formGroup.controls.dateTo.setValidators(Validators.min(event));
		if (this.dateToIsLessThanFrom(event, this.formGroup.controls.dateTo.value)) {
			this.sendDateTo = false;
			this.formGroup.controls.dateTo.setValue(event);
			this.sendDateTo = true;
		}
		const dateFrom = 'dateFrom';
		if (this.formGroup.controls[dateFrom].dirty) {
			this.filterChanged.emit();
		}
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		return dateToObj < dateFromObj;
	}

	dateToUpdated(): void {
		if (this.formGroup.controls.dateTo.dirty && this.formGroup.controls.dateTo.valid && this.sendDateTo) {
			this.filterChanged.emit();
		}
	}
}
