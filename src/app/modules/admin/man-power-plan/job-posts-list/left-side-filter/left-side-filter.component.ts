import { Component, OnInit, Input, Output, EventEmitter, AfterViewInit } from '@angular/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { FormGroup, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';

@Component({
	selector: 'hyr-left-side-filter',
	templateUrl: './left-side-filter.component.html',
	styleUrls: ['./left-side-filter.component.scss'],
})
export class LeftSideFilterComponent implements OnInit, AfterViewInit {
	@Input() sections = [
		{
			title: 'level1',
			children: [
				{
					name: 'unit 1',
					id: '1',
				},
				{
					name: 'unit 2',
					id: '2',
				},
				{
					name: 'unit 3',
					id: '3',
				},
				{
					name: 'unit 4',
					id: '4',
				},
				{
					name: 'unit 5',
					id: '5',
				},
				{
					name: 'unit 6',
					id: '6',
				},
			],
		},
		{
			title: 'Status',
			isStatus: true,
			children: [
				{ name: 'Requested - Pending', id: 1 },
				{ name: 'Requested - Approved', id: 2 },
			],
		},
		{
			title: 'Date Published',
			isDateRange: true,
		},
	];
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});

	datePublishedFrom = new Datepicker({
		key: 'datePublishedFrom',
		label: 'settings.man_power_plan_search.from',
		config: {
			hideTopLabel: true,
			classes: '',
		},
	});
	datePublishedTo = new Datepicker({
		key: 'datePublishedTo',
		label: 'settings.man_power_plan_search.to',
		validation: {},
		config: {
			hideTopLabel: true,
			classes: '',
		},
	});

	constructor(private inputsGenerator: InputsGeneratorService) {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			// this is to remove ExpressionChangedAfterItHasBeenCheckedError
			this.formGroup.reset();
		});
		const query = 'query';
		this.formGroup.controls[query].valueChanges.pipe(debounceTime(1000)).subscribe(data => {
			this.queryFieldChanged(data);
		});
	}

	ngOnInit(): void {
		this.formGroup.addControl(
			'datePublishedFrom',
			this.inputsGenerator.generateFormControl(this.datePublishedFrom),
		);
		this.formGroup.addControl('datePublishedTo', this.inputsGenerator.generateFormControl(this.datePublishedTo));
	}

	queryFieldChanged(query: string): void {
		if (!query) {
			return;
		}
		this.sendFormData();
	}

	onSubmit(): void {
		this.sendFormData();
	}

	// addDatePublished(): void {
	// 	const dateFromStr = 'datePublishedFrom';
	// 	const dateToStr = 'datePublishedTo';
	// 	const from = this.formGroup.controls[dateFromStr].value;
	// 	const to = this.formGroup.controls[dateToStr].value;
	// 	this.formData.date.from = `${from?.day}/${from?.month}/${from?.year}`;
	// 	this.formData.date.to = `${to?.day}/${to?.month}/${to?.year}`;
	// }

	dateFromUpdated(event: any): void {
		this.datePublishedTo.validation = { min: event };
		this.formGroup.controls.datePublishedTo.setValidators(Validators.min(event));
		if (this.dateToIsLessThanFrom(event, this.formGroup.controls.datePublishedTo.value)) {
			this.formGroup.controls.datePublishedTo.setValue(event);
		}
	}

	dateToIsLessThanFrom(dateFrom: any, dateTo: any): boolean {
		const dateFromObj = new Date(dateFrom?.year, dateFrom?.month, dateFrom?.day);
		const dateToObj = new Date(dateTo?.year, dateTo?.month, dateTo?.day);
		return dateToObj < dateFromObj;
	}

	filterChanged(): void {
		this.sendFormData();
	}

	sendFormData(): void {
		const value = this.formGroup.value;
		if (!value.filter) {
			delete value.filter;
		}
		console.log(value);
		this.formSubmitted.emit(value);
	}
}
