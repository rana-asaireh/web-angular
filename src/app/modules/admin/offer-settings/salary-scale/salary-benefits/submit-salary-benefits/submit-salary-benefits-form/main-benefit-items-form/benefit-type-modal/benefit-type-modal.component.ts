import { Component, Input, OnInit } from '@angular/core';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { SALARY_BENEFITS_TYPES } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-benefit-type-modal',
	templateUrl: './benefit-type-modal.component.html',
	styleUrls: ['./benefit-type-modal.component.scss'],
})
export class BenefitTypeModalComponent implements OnInit {
	@Input() formGroup = new FormGroup({});
	benefitTypes?: InputBase<string>;
	modalSchema: ModalWrapper = {
		title: 'settings.offer_settings.select_benefit_type',
		submitLabel: 'others.add',
		type: 'submit',
		submitDisabled: this.formGroup.invalid,
	};

	constructor(
		private inputsGenerator: InputsGeneratorService,
		public activeModal: NgbActiveModal,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.initBenefitTypesInput();
	}

	initBenefitTypesInput(): void {
		this.benefitTypes = new Dropdown({
			key: 'benefitTypes',
			label: 'settings.offer_settings.select_benefit_type',
			value: 'percentage',
			options: Object.values(SALARY_BENEFITS_TYPES)
				.filter(
					(type: string) =>
						type !== SALARY_BENEFITS_TYPES.COMBINED ||
						this.currentUserService.hasPermission(ADMIN_ROLES.SALARY_BENEFITS_COMBINED),
				)
				.map((type: string, index: number) => {
					return {
						id: index,
						key: type,
						value: `settings.offer_settings.${type}`,
					};
				}),
			validation: {
				required: true,
			},
			config: {
				isSearchable: true,
			},
		});
		this.formGroup.addControl('benefitTypes', this.inputsGenerator.generateFormControl(this.benefitTypes));
	}

	confirmSelection(value: any): void {
		this.activeModal.close(value);
	}
}
