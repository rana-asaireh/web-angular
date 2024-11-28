import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ExportableFieldsService } from '@shared/components/exportable-fields/exportable-fields.service';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-share-with-client-modal',
	templateUrl: './share-with-client-modal.component.html',
	styleUrls: ['./share-with-client-modal.component.scss'],
})
export class ShareWithClientModalComponent implements OnInit {
	jobPostId = '';
	exportableList?: { label: string; key: string }[];
	formGroup = this.fb.group({ selected_fields: new FormGroup({}) });
	isLoading = false;
	companyDropdown: DynamicInput = {
		key: 'company_id',
		label: 'man_power_plan.select_client',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.COMPANY,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_POST,
		validations: {
			exists: true,
		},
		options: [],
	};
	modalWrapper: ModalWrapper = {
		title: 'man_power_plan.select_client',
		submitLabel: 'others.ok',
	};

	constructor(
		public activeModal: NgbActiveModal,
		private talentAcquisition: TalentAcquisitionService,
		private fb: FormBuilder,
		private exportableFieldsService: ExportableFieldsService,
	) {}

	ngOnInit(): void {
		this.loadExportableFields();
	}

	get SelectedFieldsFormGroup(): FormGroup {
		return this.formGroup.controls.selected_fields as FormGroup;
	}

	loadExportableFields(): void {
		this.isLoading = true;
		this.talentAcquisition.getExportableFieldsList({ job_id: this.jobPostId }).subscribe(data => {
			this.exportableList = data.exportable_fields;
			this.isLoading = false;
		});
	}

	submitModal(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}
		const payload = this.preparePayloadForSubmittion();
		this.activeModal.close(payload);
	}

	preparePayloadForSubmittion(): { company_id: string; selected_fields: string[] } {
		const { company_id, selected_fields } = this.formGroup.value;
		const payload = {
			company_id,
			selected_fields: this.exportableFieldsService.formatSelectedFields({ formValues: selected_fields }),
		};
		return payload;
	}
}
