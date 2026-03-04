import { Component, Input, OnInit } from '@angular/core';
import { Item, List } from '@shared/models/dropdown-values.model';
import { DROPDOWN_VALUES_SECTION_TYPES, UNLIMITED_LIST_LIMIT } from '@shared/constants/inputs';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { apiPaths } from '@shared/api-paths';
import { ListService } from '../../../../../../admin/dropdown-values/list/list.service';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { JobSubmitField } from '@shared/models/job-submit.model';

@Component({
	selector: 'hyr-job-submit-benefits-list-v2',
	templateUrl: './job-submit-benefits-list-v2.component.html',
	styleUrls: ['./job-submit-benefits-list-v2.component.scss'],
})
export class JobSubmitBenefitsListV2Component implements OnInit {
	@Input() jobSubmitForm!: FormGroup;
	@Input() schema?: JobSubmitField;
	benefitsList: List | undefined = undefined;
	benefitsCheckBoxes: Checkbox[] = [];
	encodeURIComponent = encodeURIComponent;
	apiPaths = apiPaths;

	constructor(
		private listService: ListService,
		private inputsGeneratorService: InputsGeneratorService,
		private formBuilder: FormBuilder,
	) {}

	ngOnInit(): void {
		this.loadBenefits();
	}

	get benefitsFormGroup(): FormGroup {
		return this.jobSubmitForm.controls.benefitsFormGroup as FormGroup;
	}

	loadBenefits(term: string = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.benefits,
				{
					name: term,
					limit: UNLIMITED_LIST_LIMIT,
				},
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(benefitsList => {
				this.benefitsList = benefitsList;
				const benefitsControls: {
					[key: string]: FormControl;
				} = {};
				benefitsList.docs.forEach((benefit, index) => {
					this.benefitsCheckBoxes.push(this.createNewCheckBox({ benefit }));
					benefitsControls[benefit._id] = this.inputsGeneratorService.generateFormControl(
						this.benefitsCheckBoxes[index],
					);
					this.setBenefitAnswer(benefitsControls[benefit._id], benefit._id);
				});
				this.jobSubmitForm.addControl(
					'benefitsFormGroup',
					this.formBuilder.group(benefitsControls, {
						validators: [],
					}),
				);
			});
	}

	benefitCheckboxUpdated({ input }: { input: InputBase }) {
		this.benefitsFormGroup.patchValue({ [input.key]: !this.benefitsFormGroup.getRawValue()[input.key] });
	}

	createNewCheckBox({ benefit }: { benefit: Item }): Checkbox {
		return new Checkbox({
			key: benefit._id,
			label: `${benefit.job_post}`,
			value: false,
			config: {
				hideTopLabel: true,
				isCard: true,
				withImage: true,
				image: benefit.icon,
				classes: 'benefit-box',
				labelClasses: 'd-inline-block fs-14 label mt-1 mx-1 text-truncate mw-100',
			},
		});
	}

	setBenefitAnswer(control: FormControl, benefitId: string) {
		const benefitAnswer = this.schema?.answer?.find(benefitAnswerItem => benefitId === benefitAnswerItem);
		if (benefitAnswer) {
			control.setValue(true);
		}
	}
}
