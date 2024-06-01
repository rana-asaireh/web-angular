import { Component, Input, OnInit } from '@angular/core';
import { List } from '@shared/models/dropdown-values.model';
import { DROPDOWN_VALUES_SECTION_TYPES, UNLIMITED } from '@shared/constants/inputs';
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
	@Input() form!: FormGroup;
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
		return this.form.controls.benefitsFormGroup as FormGroup;
	}
	loadBenefits(term: string = ''): void {
		this.listService
			.getList(
				apiPaths.admin.dropdownValues.benefits,
				{
					name: term,
					limit: UNLIMITED,
				},
				DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
			)
			.subscribe(response => {
				this.benefitsList = response;
				const benefitsControls: {
					[key: string]: FormControl;
				} = {};
				response.docs.forEach((benefit, index) => {
					this.benefitsCheckBoxes.push(
						new Checkbox({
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
						}),
					);
					benefitsControls[benefit._id] = this.inputsGeneratorService.generateFormControl(
						this.benefitsCheckBoxes[index],
					);
					const benefitAnswer = this.schema?.answer?.find(
						benefitAnswerItem => benefit._id === benefitAnswerItem,
					);
					if (benefitAnswer) {
						benefitsControls[benefit._id].setValue(true);
					}
				});
				this.form.addControl(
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
}
