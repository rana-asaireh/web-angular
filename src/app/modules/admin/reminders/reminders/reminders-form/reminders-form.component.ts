import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DROPDOWN_VALUES } from '@shared/constants';

@Component({
	selector: 'hyr-reminders-form',
	templateUrl: './reminders-form.component.html',
	styleUrls: ['./reminders-form.component.scss'],
})
export class RemindersFormComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	formArray: FormArray = new FormArray([]);
	remindersList: DynamicInput[] = [];

	constructor(private fb: FormBuilder, private modalService: NgbModal) {}

	get reminders(): FormArray {
		return this.formGroup.get('reminders') as FormArray;
	}

	reminderGroup(index: number): FormGroup {
		return this.reminders.controls[index] as FormGroup;
	}

	ngOnInit(): void {
		this.formGroup = this.fb.group({
			reminders: this.fb.array([new FormGroup({})]),
		});

		this.remindersList = [
			{
				placeholder: 'settings.reminders.action',
				key: 'action',
				label: 'settings.reminders.action',
				type: 'dropdown_values',
				dropdown_values_key: DROPDOWN_VALUES.COUNTRIES,
				config: {
					hideTopLabel: true,
				},
				validations: {
					exists: true,
				},
				options: [],
			},
			{
				placeholder: '',
				key: 'time',
				label: '',
				type: 'dropdown_values',
				dropdown_values_key: DROPDOWN_VALUES.SECTORS,
				validations: {
					exists: true,
				},
				config: {
					hideTopLabel: true,
				},
				options: [],
			},
		];
	}

	showEmailTemplate(): void {
		const modal = this.modalService.open(ModalComponent, { size: 'lg' });
		modal.componentInstance.body = '<div>test offer template</div>';
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	removeReminder(index: number): void {
		this.reminders.removeAt(index);
	}

	addNewReminder(): void {
		this.reminders.push(new FormGroup({}));
	}

	saveReminders(): void {
		console.log(this.formGroup);
		console.log(this.formGroup.value.reminders);
	}
}
