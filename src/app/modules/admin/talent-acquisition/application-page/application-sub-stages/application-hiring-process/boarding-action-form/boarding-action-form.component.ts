import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';

@Component({
	selector: 'hyr-boarding-action-form',
	templateUrl: './boarding-action-form.component.html',
	styleUrls: ['./boarding-action-form.component.scss'],
})
export class BoardingActionFormComponent implements OnInit {
	constructor(private inputsGenerator: InputsGeneratorService, private fb: FormBuilder) {}

	activeTab = '';
	boardingSchema = [
		{
			name: 'endorsement',
			upload: false,
			checklist: [{ name: 'endorsement', type: 'checkbox' }],
		},
		{
			name: 'document collection',
			upload: false,
			checklist: [
				{ name: 'CICPA Introduction form', type: 'upload' },
				{ name: 'CICPA Undertaking', type: 'upload' },
				{ name: 'Labor Contract', type: 'upload' },
			],
		},
		{
			name: 'medical',
			upload: false,
			checklist: [],
		},
		{
			name: 'visa',
			upload: false,
			checklist: [],
		},
		{
			name: 'government formalities',
			upload: false,
			checklist: [],
		},
		{
			name: 'ticketing',
			upload: false,
			checklist: [],
		},
		{
			name: 'deployment',
			upload: false,
			checklist: [],
		},
		{
			name: 'successful',
			upload: false,
			checklist: [],
		},
	];
	formGroup = new FormGroup({});

	checkbox = new Checkbox({
		key: 'endorsement',
		label: 'endorsement',
		value: false,
		config: {
			hideTopLabel: true,
			isCard: true,
		},
	});

	ngOnInit(): void {
		this.activeTab = this.boardingSchema[0].name;
		this.generateForm();
	}

	changeTab(tabId: string): void {
		this.activeTab = tabId;
	}

	generateForm(): void {
		this.formGroup = this.fb.group({});

		this.boardingSchema.map((item: any) => {
			this.formGroup.addControl(item.name, this.fb.array([]));
			this.generateFormGroup(item.name, item.checklist);
		});

		console.log(this.formGroup);
	}

	// get list form array
	categoryListArrayForm(name: string): FormArray {
		return this.formGroup.get(name) as FormArray;
	}

	generateFormGroup(name: string, checklist: any): any {
		if (checklist.type === 'checkbox') {
			checklist.map((forGroupItem: any) => {
				console.log(this.categoryListArrayForm(name).controls);
				this.categoryListArrayForm(name).controls.push(
					new FormGroup({
						[forGroupItem.name]: this.inputsGenerator.generateFormControl(this.checkbox),
					}),
				);
			});
		}
	}
}
