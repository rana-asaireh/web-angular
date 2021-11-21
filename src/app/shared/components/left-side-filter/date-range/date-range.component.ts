import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DateRangeChild } from '@shared/models/filterAccordionSection.model';

@Component({
	selector: 'hyr-date-range',
	templateUrl: './date-range.component.html',
	styleUrls: ['./date-range.component.scss'],
})
export class DateRangeComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() dateRangeInfo: DateRangeChild = {
		key: '',
		isDateRange: true,
		title: '',
	};
	@Output() dateChanged = new EventEmitter<any>();
	dateFormGroup!: FormGroup;

	dateFrom = new Datepicker({
		key: 'from',
		label: 'others.from',
		placeholder: 'others.from',
		config: {
			hideTopLabel: true,
			defaultEmpty: true,
		},
	});
	dateTo = new Datepicker({
		key: 'to',
		label: 'others.to',
		placeholder: 'others.to',
		validation: {},
		config: {
			hideTopLabel: true,
			defaultEmpty: true,
		},
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.initializeFormControls();
	}

	initializeFormControls(): void {
		this.dateFormGroup = this.inputGeneratorService.generateFormGroup([this.dateFrom, this.dateTo]);
		this.form.addControl(this.dateRangeInfo.key, this.dateFormGroup);
	}
}
