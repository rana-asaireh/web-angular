import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ExportableFields } from '@shared/models/job-post.model';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';

@Component({
	selector: 'hyr-export-applications-fields',
	templateUrl: './export-applications-fields.component.html',
	styleUrls: ['./export-applications-fields.component.scss'],
})
export class ExportApplicationsFieldsComponent implements OnInit {
	@Input() jobPostId!: string;
	@Input() formGroup!: FormGroup;
	@Input() isSharedWithClient = false;
	@Output() exportableFieldsLoaded = new EventEmitter();
	isLoading = true;
	hasAnyExportableFields = true;
	exportableFieldsFormGroup!: FormGroup;
	checkListExportableFieldsFormGroup!: FormGroup;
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
	jobApplicationExportableFields!: ExportableFields[];
	checkListExportableFields!: ExportableFields[];
	hasApplicationExportableFields = false;
	hasChecklistExportableFields = false;
	hasExportableFields = false;

	constructor(private talentAcquisition: TalentAcquisitionService) {}

	ngOnInit(): void {
		this.initializeForms();
		this.getExportableFields();
	}

	getExportableFields(): void {
		this.talentAcquisition
			.getExportableFieldsList({ job_id: this.jobPostId })
			.subscribe(({ check_list_exportable_fields, exportable_fields }) => {
				this.jobApplicationExportableFields = exportable_fields;
				this.checkListExportableFields = this.fillChecklistExportableFields({
					checklistExportableFields: check_list_exportable_fields,
				});
				this.isLoading = false;
				this.updateExportableFieldsConditions();
			});
	}

	fillChecklistExportableFields({
		checklistExportableFields,
	}: {
		checklistExportableFields: ExportableFields[];
	}): ExportableFields[] {
		if (!this.isSharedWithClient) {
			return checklistExportableFields;
		}
		return checklistExportableFields.map(checklistExportableField => {
			return {
				label: checklistExportableField.label,
				key: `${checklistExportableField.category}.${checklistExportableField.label}`,
			};
		});
	}

	updateExportableFieldsConditions(): void {
		this.hasApplicationExportableFields = !!this.jobApplicationExportableFields.length;
		this.hasChecklistExportableFields = !!this.checkListExportableFields.length;
		const hasAnyExportableFields = this.hasApplicationExportableFields || this.hasAnyExportableFields;
		this.exportableFieldsLoaded.emit({ canEnableSubmitButton: hasAnyExportableFields });
	}

	initializeForms(): void {
		this.exportableFieldsFormGroup = this.getFormGroup({
			formGroupKey: this.FORM_GROUPS_TYPES.EXPORTABLE_FIELDS_FORM_GROUP.CAMEL_CASE,
		});
		this.checkListExportableFieldsFormGroup = this.getFormGroup({
			formGroupKey: this.FORM_GROUPS_TYPES.CHECK_LIST_EXPORTABLE_FIELDS_FORM_GROUP.CAMEL_CASE,
		});
	}

	getFormGroup({ formGroupKey }: { formGroupKey: string }): FormGroup {
		return this.formGroup.get(formGroupKey) as FormGroup;
	}
}
