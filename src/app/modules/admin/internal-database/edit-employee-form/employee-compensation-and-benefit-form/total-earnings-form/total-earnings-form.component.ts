import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-total-earnings-form',
	templateUrl: './total-earnings-form.component.html',
	styleUrls: ['./total-earnings-form.component.scss'],
})
export class TotalEarningsFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Output() valuesChanged = new EventEmitter<any>();

	incentive = new TextBox({
		key: 'incentive',
		label: 'internal_database.incentive',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0 },
	});
	totalEarnings = new TextBox({
		key: 'total_earnings',
		label: 'internal_database.total_earnings',
		placeholder: 'internal_database.enter',
		type: 'number',
		config: {
			isDisabled: true,
			hideTopLabel: true,
		},
		validation: { min: 0 },
	});

	constructor(private inputGeneratorService: InputsGeneratorService) {}

	ngOnInit(): void {
		this.addControlsToForm();
	}

	addControlsToForm(): void {
		this.form.addControl(this.incentive.key, this.inputGeneratorService.generateFormControl(this.incentive));
		this.form.addControl(
			this.totalEarnings.key,
			this.inputGeneratorService.generateFormControl(this.totalEarnings),
		);
	}
}
