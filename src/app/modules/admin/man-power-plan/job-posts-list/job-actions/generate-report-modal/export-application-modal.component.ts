import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-generate-report-modal',
	templateUrl: './export-application-modal.component.html',
	styleUrls: ['./export-application-modal.component.scss'],
})
export class ExportApplicationModalComponent {
	@Input() jobPostId!: string;
	formGroup = this.fb.group({
		exportableFieldsFormGroup: new FormGroup({}),
		checkListExportableFieldsFormGroup: new FormGroup({}),
	});
	isSubmitButtonEnabled = false;

	modalWrapper: ModalWrapper = {
		title: 'man_power_plan.select_exportable_fields',
		submitLabel: 'others.ok',
	};

	constructor(public activeModal: NgbActiveModal, private fb: FormBuilder) {}

	submitModal(): void {
		this.activeModal.close(this.generatePayload());
	}

	generatePayload(): { selected_fields: { [key: string]: string }[] } {
		const payload: { [key: string]: string }[] = [];
		(Object.values(this.formGroup.value) as { [key: string]: boolean }[]).forEach(field => {
			Object.entries(field).forEach(([key, value]) => {
				if (value) {
					payload.push({ key });
				}
			});
		});
		return { selected_fields: payload };
	}

	getFormGroup({ formGroupKey }: { formGroupKey: string }): FormGroup {
		return this.formGroup.get(formGroupKey) as FormGroup;
	}

	exportableFieldsLoaded({ canEnableSubmitButton }: { canEnableSubmitButton: boolean }): void {
		this.isSubmitButtonEnabled = canEnableSubmitButton;
	}
}
