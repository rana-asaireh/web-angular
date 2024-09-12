import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-total-remuneration-form',
	templateUrl: './total-remuneration-form.component.html',
	styleUrls: ['./total-remuneration-form.component.scss'],
})
export class TotalRemunerationFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Output() valuesChanged = new EventEmitter<any>();

	hardshipAllowance = new TextBox({
		key: 'hardship_allowance',
		label: 'internal_database.hardship_allowance',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0 },
	});
	accommodationLiveOutAllowance = new TextBox({
		key: 'accommodation_live_out_allowance',
		label: 'internal_database.accommodation_live_out_allowance',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0 },
	});
	signingBonus = new TextBox({
		key: 'signing_bonus',
		label: 'internal_database.signing_bonus',
		placeholder: 'others.enter_v2',
		type: 'number',
		validation: { min: 0 },
	});
	others = new TextBox({
		key: 'others',
		label: 'internal_database.others',
		type: 'number',
		placeholder: 'internal_database.enter',
		validation: { min: 0 },
	});
	totalRemuneration = new TextBox({
		key: 'total_remuneration',
		label: 'internal_database.total_remuneration',
		type: 'number',
		placeholder: 'internal_database.enter',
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
		this.form.addControl(
			this.hardshipAllowance.key,
			this.inputGeneratorService.generateFormControl(this.hardshipAllowance),
		);
		this.form.addControl(
			this.accommodationLiveOutAllowance.key,
			this.inputGeneratorService.generateFormControl(this.accommodationLiveOutAllowance),
		);
		this.form.addControl(this.signingBonus.key, this.inputGeneratorService.generateFormControl(this.signingBonus));
		this.form.addControl(this.others.key, this.inputGeneratorService.generateFormControl(this.others));
		this.form.addControl(
			this.totalRemuneration.key,
			this.inputGeneratorService.generateFormControl(this.totalRemuneration),
		);
	}
}
