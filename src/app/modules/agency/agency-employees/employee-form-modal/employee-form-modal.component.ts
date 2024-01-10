import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { AgencyEmployee } from '@shared/models/agency.model';
import { AgencyEmployeeService } from '../../services/agency-employee.service';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { AgencyService } from '../../services/agency.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-employee-form-modal',
	templateUrl: './employee-form-modal.component.html',
	styleUrls: ['./employee-form-modal.component.scss'],
})
export class EmployeeFormModalComponent implements OnInit {
	@Input() employee!: AgencyEmployee;
	@Input() agencyId!: string;
	formGroup: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	isSubmitButtonDisabled = false;
	firstName: InputBase<string> = new TextBox({
		key: 'first_name',
		type: 'text',
		label: 'others.input.label.first_name',
		placeholder: 'others.enter_v2',
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		placeholder: 'others.enter_v2',
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
		placeholder: 'others.enter_v2',
		validation: { required: true },
		config: {
			isDisabled: false,
		},
	});
	phoneNumber: InputBase<string> = new PhoneInput({
		key: 'phone_number',
		type: 'phone-input',
		label: 'others.input.label.mobile',
		value: '',
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private agencyEmployeeService: AgencyEmployeeService,
		private agencyService: AgencyService,
		private modal: NgbActiveModal,
	) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: this.employee?._id ? 'agency.employees.update_employee' : 'agency.employees.create_new_employee',
			isSubmitButtonShown: true,
			submitLabel: this.employee?._id ? 'others.update' : 'others.add',
		};
		this.initializeForm();
		if (this.employee) {
			this.fillFormValues();
			if (this.employee._id) {
				if (!this.email.config) {
					this.email.config = {};
				}

				this.email.config.isDisabled = true;
			}
		}
	}

	initializeForm(): void {
		this.formGroup = this.inputsGenerator.generateFormGroup([
			this.firstName,
			this.lastName,
			this.email,
			this.phoneNumber,
		]);
	}

	fillFormValues(): void {
		this.formGroup.patchValue({
			phone_number: this.employee.phone_number,
			first_name: this.employee.first_name,
			last_name: this.employee.last_name,
			email: this.employee.email,
		});
	}

	createOrUpdateEmployee(): void {
		const data = this.formGroup.value;
		data.parent = this.agencyId;
		this.formGroup.markAllAsTouched();
		this.isSubmitButtonDisabled = true;
		if (this.employee?._id) {
			this.agencyEmployeeService.update(this.employee._id, data).subscribe(
				() => {
					this.agencyService.modalApiSuccessMessage({
						message: 'agency.employees.employee_updated_successfully',
						isSubmitButtonDisabled: this.isSubmitButtonDisabled,
						modalInstance: this.modal,
					});
				},
				() => (this.isSubmitButtonDisabled = false),
			);
		} else {
			this.agencyEmployeeService.create(data).subscribe(
				() => {
					this.agencyService.modalApiSuccessMessage({
						message: 'agency.employees.employee_added_successfully',
						isSubmitButtonDisabled: this.isSubmitButtonDisabled,
						modalInstance: this.modal,
					});
				},
				() => (this.isSubmitButtonDisabled = false),
			);
		}
	}
}
