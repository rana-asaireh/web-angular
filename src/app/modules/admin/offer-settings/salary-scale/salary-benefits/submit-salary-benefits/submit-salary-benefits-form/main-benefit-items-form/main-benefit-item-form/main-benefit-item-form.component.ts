import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';

@Component({
	selector: 'hyr-main-benefit-item-form',
	templateUrl: './main-benefit-item-form.component.html',
	styleUrls: ['./main-benefit-item-form.component.scss'],
})
export class MainBenefitItemFormComponent implements OnInit {
	constructor() {}

	@Output() removeMainBenefit = new EventEmitter();
	@Output() showSelectBenefitType = new EventEmitter();
	@Output() percentageUpdated = new EventEmitter();
	@Input() benefitsToShow: FormArray = new FormArray([]);
	@Input() mainBenefits: FormArray = new FormArray([]);
	@Input() mainBenefitFormGroup: FormGroup = new FormGroup({});
	@Input() name!: InputBase;
	@Input() amount!: InputBase;
	@Input() percentage!: InputBase;
	@Input() last = false;
	@Input() index!: number;

	ngOnInit(): void {}
}
