import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-sub-benefit-item-form',
	templateUrl: './sub-benefit-item-form.component.html',
	styleUrls: ['./sub-benefit-item-form.component.scss'],
})
export class SubBenefitItemFormComponent implements OnInit {
	constructor(
		private inputsGenerator: InputsGeneratorService,
		public modalService: NgbModal,
		public translateService: TranslateService,
	) {}

	@Input() mainBenefit: FormGroup = new FormGroup({});
	subPercentageTotal = 0;
	showSubPercentageTotalWarningMessage = false;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_of_sub_benefit',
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

	ngOnInit(): void {}

	get subBenefits(): FormArray {
		return this.mainBenefit.get('subBenefits') as FormArray;
	}

	subBenefitFormGroup(index: number): FormGroup {
		return this.subBenefits.controls[index] as FormGroup;
	}

	addNewSubBenefitForm(): void {
		this.subBenefits.push(
			new FormGroup({
				name: this.inputsGenerator.generateFormControl(this.name),
				percentage: this.inputsGenerator.generateFormControl(this.percentage),
			}),
		);
	}

	removeSubBenefit(index: number): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		modal.componentInstance.body = this.translateService.instant(
			'settings.offer_settings.are_you_sure_want_to_delete_this_sub_benefit',
		);

		modal.result
			.then(result => {
				if (result) {
					this.subBenefits.removeAt(index);
				}
			})
			.catch(() => {})
			.finally();
	}

	validateSubPercentageTotal(): void {
		// show warning message if total percentages not equal 100
		this.showSubPercentageTotalWarningMessage = this.subPercentageTotal > 100;
	}

	getSubPercentageTotal(): void {
		this.subPercentageTotal = 0;

		// get percentage inputs total
		this.subBenefits.controls.forEach((weight: any) => {
			if (weight?.controls?.percentage?.value) {
				this.subPercentageTotal += Number(weight?.controls?.percentage?.value);
			}
		});
	}

	percentageUpdated(): void {
		this.getSubPercentageTotal();
		this.validateSubPercentageTotal();
	}
}
