import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Counter } from 'src/app/shared/components/form-inputs/components/counter/counter';
import { Dropdown } from 'src/app/shared/components/form-inputs/components/dropdown/dropdown';
import { InputBase } from 'src/app/shared/components/form-inputs/input-base';
import { InputsGeneratorService } from 'src/app/shared/components/form-inputs/services/inputs-generator.service';
import { OFFER_REQUISITION_TYPE } from 'src/app/shared/constants';
import { OfferRequisition } from 'src/app/shared/models/offer-requisition.model';
import { User } from 'src/app/shared/models/user.model';
import { FullNamePipe } from 'src/app/shared/pipes/full-name.pipe';

@Component({
	selector: 'hyr-offer-requisition-submit-form',
	templateUrl: './offer-requisition-submit-form.component.html',
	styleUrls: ['./offer-requisition-submit-form.component.scss'],
})
export class OfferRequisitionSubmitFormComponent implements OnChanges {
	formGroup: FormGroup = new FormGroup({});
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() type: string | null = '';
	@Input() users = [];
	@Input() loading = false;
	@Input() currentOfferRequisition: OfferRequisition | undefined;

	approversLevelsCounter = new Counter({
		key: 'approversLevelsCounter',
		value: 1,
		label: 'settings.offer_settings.number_of_approvers',
		validation: {
			required: true,
		},
		config: {
			isReadOnly: true,
		},
	});

	approvers: InputBase<string> = new Dropdown({
		key: 'approvers',
		label: '',
		value: '',
		placeholder: '',
		validation: {
			required: true,
		},
		config: {
			hideTopLabel: true,
			multiple: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private fb: FormBuilder,
		private ref: ChangeDetectorRef,
		private fullName: FullNamePipe,
	) {}

	ngOnChanges(): void {
		this.formGroup.addControl(
			'approversLevelsCounter',
			this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
		);
		this.approvers.options = this.users.map((user: User, index: number) => {
			return {
				id: index,
				key: user._id,
				value: this.fullName.transform(user),
			};
		});

		this.formGroup.addControl(
			'levels',
			new FormArray([
				new FormGroup({
					approvers: this.inputsGenerator.generateFormControl(this.approvers),
				}),
			]),
		);

		this.formGroup.addControl('org_structure', new FormControl(true));
		this.populateOfferRequisitionData();
	}

	get levels(): FormArray {
		return this.formGroup.get('levels') as FormArray;
	}

	levelGroup(index: number): FormGroup {
		return this.levels.controls[index] as FormGroup;
	}

	// build and populate update form with data
	populateOfferRequisitionData(): void {
		if (!this.currentOfferRequisition) {
			return;
		}
		const req = {
			approvers: [{}],
		};
		req.approvers =
			this.type === OFFER_REQUISITION_TYPE.ORGANIZATION
				? this.currentOfferRequisition.org_structure_approvers
				: this.currentOfferRequisition.final_approvers;
		if (req && req.approvers) {
			this.formGroup.controls.approversLevelsCounter.patchValue(req.approvers.length);
			this.formGroup = this.fb.group({
				approversLevelsCounter: this.inputsGenerator.generateFormControl(this.approversLevelsCounter),
				org_structure: this.fb.control(new FormControl(false)),
				levels: this.fb.array(
					req.approvers.map(() => {
						return new FormGroup({
							approvers: this.inputsGenerator.generateFormControl(this.approvers),
						});
					}),
				),
			});
			this.ref.detectChanges();
			req.approvers.map((res, index) => {
				this.levelGroup(index).patchValue(res);
			});
			this.levels.patchValue(req.approvers);
			this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
			this.formGroup.get('org_structure')?.patchValue(this.type === OFFER_REQUISITION_TYPE.ORGANIZATION);
		}
	}

	addLevel(): void {
		this.levels.push(
			new FormGroup({
				approvers: this.inputsGenerator.generateFormControl(this.approvers),
			}),
		);

		this.formGroup.controls.approversLevelsCounter.patchValue(this.levels.length);
	}

	removeLastLevel(): void {
		this.levels.removeAt(this.levels.length - 1);
	}

	onSubmit(): void {
		this.formGroup.value.levels.map((level: any, index: number) => {
			level.order = index + 1;
		});
		this.formSubmitted.emit(this.formGroup.value);
	}
}
