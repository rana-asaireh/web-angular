import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Certificate } from '@shared/models/certificate.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { adjustDateByDays, fromNgbDateToDate, generateDateObject, yearMonthDay } from '@shared/utilities/dates';
import { ProfileSchemaService } from '@v2/profile-v2/schemas/profile-schema.service';

@Component({
	selector: 'hyr-certificates-modal',
	templateUrl: './certificates-modal.component.html',
	styleUrls: ['./certificates-modal.component.scss'],
})
export class CertificatesModalComponent implements OnInit {
	formGroup = new FormGroup({});
	@Input() sectionData?: Certificate;
	@Input() isEdit = false;
	certificateSchemaFields?: DynamicInput[];
	modalSchema: ModalWrapper = {
		title: 'job_seeker.certificates',
		submitLabel: 'others.update',
	};
	isSubmitButtonDisabled = false;

	constructor(private modal: NgbActiveModal, private profileSchemaService: ProfileSchemaService) {}

	ngOnInit(): void {
		this.certificateSchemaFields = this.profileSchemaService
			.getProfileSchema()
			.find(item => item.section === 'certificates')?.fields[0].children;
		if (this.certificateSchemaFields) {
			this.certificateSchemaFields = [...this.certificateSchemaFields];
		}
		if (this.sectionData) {
			this.certificateSchemaFields?.forEach(field => {
				if (this.sectionData?.[field.key]) {
					if (field.type === INPUT_BUILDER_TYPES.DATE) {
						field.answer = generateDateObject(this.sectionData?.[field.key]);
					} else {
						field.answer = this.sectionData?.[field.key];
					}
				}
			});
		} else {
			this.certificateSchemaFields?.forEach(field => {
				field.answer = [];
			});
		}
	}

	onSubmit(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			const formattedResponse = {};
			Object.keys(this.formGroup.value).forEach((key: string) => {
				const value = this.formGroup.value?.[key];
				if (value.year && value.month && value.day) {
					return (formattedResponse[key] = yearMonthDay(value));
				}
				return (formattedResponse[key] = value);
			});

			this.modal.close({ certificate: formattedResponse, isEdit: this.isEdit });
		}
	}

	onDateChange(event: { key: string; dateValue: any }): void {
		if (event.key === 'start_date') {
			console.log(adjustDateByDays({ date: new Date(event.dateValue), days: 1 }));
			console.log(event.dateValue);
			const endDateValue = this.formGroup.value.end_date;
			const endDateSchemaIndex = this.certificateSchemaFields?.findIndex(field => field.key === 'end_date');
			if (endDateSchemaIndex && this.certificateSchemaFields?.[endDateSchemaIndex]) {
				const nativeDate = adjustDateByDays({ date: fromNgbDateToDate(event.dateValue), days: 1 });
				this.certificateSchemaFields[endDateSchemaIndex].validations = {
					...this.certificateSchemaFields[endDateSchemaIndex].validations,
					min: generateDateObject(nativeDate, true),
				};
				this.certificateSchemaFields[endDateSchemaIndex].answer = endDateValue;
				this.certificateSchemaFields[endDateSchemaIndex] = {
					...this.certificateSchemaFields[endDateSchemaIndex],
				};
			}
		} else if (event.key === 'end_date') {
			const startDateValue = this.formGroup.value.start_date;
			const startDateSchemaIndex = this.certificateSchemaFields?.findIndex(field => field.key === 'start_date');
			if (startDateSchemaIndex && this.certificateSchemaFields?.[startDateSchemaIndex]) {
				this.certificateSchemaFields[startDateSchemaIndex].validations = {
					...this.certificateSchemaFields[startDateSchemaIndex].validations,
					max: event.dateValue,
				};
				this.certificateSchemaFields[startDateSchemaIndex].answer = startDateValue;
				this.certificateSchemaFields[startDateSchemaIndex] = {
					...this.certificateSchemaFields[startDateSchemaIndex],
				};
			}
		}
	}
}
