import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { SalaryBenefitsService } from '../../service/salary-benefits.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';

@Component({
	selector: 'hyr-submit-salary-benefits-form',
	templateUrl: './submit-salary-benefits-form.component.html',
	styleUrls: ['./submit-salary-benefits-form.component.scss'],
})
export class SubmitSalaryBenefitsFormComponent implements OnInit {
	constructor(
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private salaryBenefitsService: SalaryBenefitsService,
		private inputsGenerator: InputsGeneratorService,
	) {}

	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() action = 'create';
	@Input() isLoading = false;

	benefitDetails = null;
	// TODO:: validate actions
	canCreate = true; // should be false
	canUpdate = true; // should be false
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_of_benefit',
		validation: {
			required: true,
		},
	});
	percentage: InputBase<string> = new TextBox({
		key: 'percentage',
		label: 'settings.offer_settings.percentage_100',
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
		},
	});

	ngOnInit(): void {
		// this.initializeForm();
		this.route.paramMap.subscribe((params: ParamMap) => {
			const benefitId = params.get('id') as string;
			this.getBenefitDetails(benefitId);
		});
	}

	initializeForm(): void {
		this.formGroup = this.fb.group({
			salaryScaleLevels: this.fb.array([]),
			mainBenefits: this.fb.array([]),
			// mainInfo: this.fb.group({})
		});
	}

	// build and populate update form with data
	generateUpdateBenefitForm(details: any): void {
		this.formGroup = this.fb.group({
			salaryScaleLevels: this.fb.array([]),
			mainBenefits: this.fb.array(
				details.benefits.map((benefit: any) => {
					if (benefit.details.percentage) {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
							percentage: this.inputsGenerator.generateFormControl(this.percentage),
							subBenefits: this.fb.array(
								benefit.sub_benefit.map(() => {
									return new FormGroup({
										name: this.inputsGenerator.generateFormControl(this.name),
										percentage: this.inputsGenerator.generateFormControl(this.percentage),
									});
								}),
							),
						});
					} else if (benefit.details.amount) {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
							amount: this.inputsGenerator.generateFormControl(this.amount),
						});
					} else {
						return new FormGroup({
							name: this.inputsGenerator.generateFormControl(this.name),
						});
					}
				}),
			),
			// mainInfo: this.fb.group({})
		});
		console.log(this.formGroup);

		// this.formGroup.addControl(
		//     this.removeSpaces(this.criteriaFormItem.name),
		//     this.fb.group({
		//         name: new FormControl(this.criteriaFormItem.name),
		//         totalCriteriaWeight: this.inputsGenerator.generateFormControl(this.totalCriteriaWeight),
		//         criteriaCount: this.inputsGenerator.generateFormControl(this.criteriaCount),
		//         criterias: this.fb.array(
		//             this.evaluationFormDetails.categories[this.getItemIndex()].criteria.map(() => {
		//                 return new FormGroup({
		//                     name: this.inputsGenerator.generateFormControl(this.criteriaName),
		//                     weight: this.inputsGenerator.generateFormControl(this.criteriaWeight),
		//                 });
		//             }),
		//         ),
		//     }),
		// );
		//
		// this.totalCriteriaWeightControl.patchValue(this.evaluationFormDetails.categories[this.getItemIndex()].weight);
		// this.criterias.patchValue(
		//     this.evaluationFormDetails.categories[this.getItemIndex()].criteria.map((item: any) => {
		//         return {
		//             name: item.display_name,
		//             weight: item.weight,
		//         };
		//     }),
		// );
		//
		// this.changeDetectRef.detectChanges();
		// this.criteriaListCount.patchValue(this.criterias.length);
	}

	getBenefitDetails(benefitId: string): void {
		console.log(benefitId);
		this.salaryBenefitsService.getSalaryBenefitItem(benefitId).subscribe((data: any) => {
			console.log(data);
			this.benefitDetails = data;
			this.generateUpdateBenefitForm(data);
		});
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		this.formSubmitted.emit(this.formGroup.value);
		console.log(this.formGroup);
		console.log(this.formGroup.value);
	}
}
