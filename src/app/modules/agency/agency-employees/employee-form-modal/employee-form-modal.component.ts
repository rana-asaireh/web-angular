import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PhoneInput } from '@shared/components/form-inputs/components/phone-input/phone-input';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { AgencyEmployee } from '@shared/models/agency.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { AgencyEmployeeService } from '../../services/agency-employee.service';

import { ModalWrapper } from '@shared/models/modal-wrapper.model';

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
		validation: { required: true },
	});
	lastName: InputBase<string> = new TextBox({
		key: 'last_name',
		type: 'text',
		label: 'others.input.label.last_name',
		validation: { required: true },
	});
	email: InputBase<string> = new TextBox({
		key: 'email',
		type: 'email',
		label: 'others.input.label.email',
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
		public activeModal: NgbActiveModal,
		private inputsGenerator: InputsGeneratorService,
		private agencyEmployeeService: AgencyEmployeeService,
		private toastService: ToastService,
		private translateService: TranslateService,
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
					this.isSubmitButtonDisabled = false;
					this.toastService.show(
						this.translateService.instant('agency.employees.employee_updated_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.activeModal.close(true);
				},
				() => (this.isSubmitButtonDisabled = false),
			);
		} else {
			this.agencyEmployeeService.create(data).subscribe(
				() => {
					this.isSubmitButtonDisabled = false;
					this.toastService.show(
						this.translateService.instant('agency.employees.employee_added_successfully'),
						{
							classname: 'bg-success text-light',
						},
					);
					this.activeModal.close(true);
				},
				() => (this.isSubmitButtonDisabled = false),
			);
		}
	}
}
