import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-main-benefit-item-form',
	templateUrl: './main-benefit-item-form.component.html',
	styleUrls: ['./main-benefit-item-form.component.scss'],
})
export class MainBenefitItemFormComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		public modalService: NgbModal,
		public translateService: TranslateService,
	) {}
	percentageTotal = 0;
	showPercentageTotalWarningMessage = false;
	@Input() formGroup: FormGroup = new FormGroup({});
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_of_benefit',
		validation: {
			required: true,
		},
	});
	percentage: InputBase<string> = new TextBox({
		key: 'percentage',
		label: 'settings.offer_settings.percentage',
		type: 'number',
		validation: {
			required: true,
			min: 0,
			max: 100,
		},
	});
	amount: InputBase<string> = new TextBox({
		key: 'amount',
		label: 'settings.offer_settings.amount',
		type: 'number',
		validation: {
			required: true,
			min: 0,
			max: 100,
		},
	});

	ngOnInit(): void {
		this.addNewBenefitForm();
	}

	get mainBenefits(): FormArray {
		return this.formGroup.get('mainBenefits') as FormArray;
	}

	addNewBenefitForm(): void {
		console.log(this.mainBenefits);
		this.mainBenefits.push(
			new FormGroup({
				name: this.inputsGenerator.generateFormControl(this.name),
				percentage: this.inputsGenerator.generateFormControl(this.percentage),
				amount: this.inputsGenerator.generateFormControl(this.amount),
				subBenefits: this.fb.array([]),
			}),
		);
	}

	removeMainBenefit(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_main_benefit',
		);

		modal.result
			.then(result => {
				if (result) {
					this.mainBenefits.removeAt(index);
				}
			})
			.catch(() => {})
			.finally();
	}

	addNewBenefit(): void {
		this.addNewBenefitForm();
	}

	validatePercentageTotal(event: any): void {
		// show warning message if total not equal 100
		this.showPercentageTotalWarningMessage = this.percentageTotal !== 100;

		console.log(event);
		console.log(this.percentageTotal);
		// validate and correct the input
		if (this.percentageTotal > 100) {
			event.control.patchValue(100 - (this.percentageTotal - Number(event.control.value)));
		}
	}

	getPercentageTotal(): void {
		this.percentageTotal = 0;

		// get percentage inputs total
		this.mainBenefits.controls.forEach((weight: any) => {
			if (weight?.controls?.percentage?.value) {
				this.percentageTotal += Number(weight?.controls?.percentage?.value);
			}
			console.log(this.percentageTotal);
		});
	}

	percentageUpdated($event: any): void {
		console.log($event);
		this.getPercentageTotal();
		this.validatePercentageTotal(event);
	}
}
