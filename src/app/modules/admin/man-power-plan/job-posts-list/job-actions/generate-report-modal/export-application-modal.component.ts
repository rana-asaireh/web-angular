import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { TalentAcquisitionService } from '../../../../talent-acquisition/services/talent-acquisition.service';
import { ExportableFieldsType } from '@shared/models/job-post.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-generate-report-modal',
	templateUrl: './export-application-modal.component.html',
	styleUrls: ['./export-application-modal.component.scss'],
})
export class ExportApplicationModalComponent implements OnInit {
	@Input() jobPostId!: string;
	FORM_GROUPS_TYPES = {
		EXPORTABLE_FIELDS_FORM_GROUP: {
			CAMEL_CASE: 'exportableFieldsFormGroup',
			SNAKE_CASE: 'exportable_fields',
		},
		CHECK_LIST_EXPORTABLE_FIELDS_FORM_GROUP: {
			CAMEL_CASE: 'checkListExportableFieldsFormGroup',
			SNAKE_CASE: 'check_list_exportable_fields',
		},
	};
	exportableList?: ExportableFieldsType;
	formGroup = this.fb.group({
		exportableFieldsFormGroup: new FormGroup({}),
		checkListExportableFieldsFormGroup: new FormGroup({}),
	});
	exportableFieldsFormGroup = this.getFormGroup({
		formGroupKey: this.FORM_GROUPS_TYPES.EXPORTABLE_FIELDS_FORM_GROUP.CAMEL_CASE,
	});
	checkListExportableFieldsFormGroup = this.getFormGroup({
		formGroupKey: this.FORM_GROUPS_TYPES.CHECK_LIST_EXPORTABLE_FIELDS_FORM_GROUP.CAMEL_CASE,
	});
	selectAllExportableFields: DynamicInput = {
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		key: 'exportable_fields_select_all',
		label: 'man_power_plan.select_all',
		value: true,
		config: {
			hideTopLabel: true,
		},
	};
	selectAllCheckListExportableFields: DynamicInput = {
		type: INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
		key: 'check_list_exportable_fields_select_all',
		label: 'man_power_plan.select_all',
		config: {
			hideTopLabel: true,
		},
	};
	isLoading = false;
	modalWrapper: ModalWrapper = {
		title: 'man_power_plan.select_exportable_fields',
		submitLabel: 'others.ok',
	};
	constructor(
		public activeModal: NgbActiveModal,
		private fb: FormBuilder,
		private talentAcquisition: TalentAcquisitionService,
	) {}

	ngOnInit(): void {
		this.isLoading = true;
		this.talentAcquisition.getExportableFieldsList({ job_id: this.jobPostId }).subscribe(data => {
			this.exportableList = data;
			this.isLoading = false;
		});
	}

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

	selectAllUpdated({
		$event,
		formGroupKey,
		formGroupName,
	}: {
		$event: { event: { control: FormControl; input: Checkbox; targetValue: string }; input: DynamicInput };
		formGroupKey: string;
		formGroupName: string;
	}): void {
		this.exportableList?.[formGroupKey]?.forEach((field: { label: string; key: string }) => {
			this?.[formGroupName]?.patchValue({ [field.key]: $event.event.control.value });
		});
	}
}
