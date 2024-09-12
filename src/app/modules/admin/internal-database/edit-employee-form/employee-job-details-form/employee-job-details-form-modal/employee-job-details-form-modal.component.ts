import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobDetailsItem } from '@shared/models/internal-database.model';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-employee-job-details-form-modal',
	templateUrl: './employee-job-details-form-modal.component.html',
	styleUrls: ['./employee-job-details-form-modal.component.scss'],
})
export class EmployeeJobDetailsFormModalComponent implements OnInit, AfterViewInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() selectedItemForEdit: JobDetailsItem | undefined;
	@Input() indexOfItemForEdit!: number;
	jobDetailsForm: FormGroup = new FormGroup({});
	selectedCategoryName: string | undefined = '';
	selectedProductName: string | undefined = '';
	selectedSpecialtyName: string | undefined = '';
	showFormEmptyMsg = false;
	showStartDateShouldBeLessThanEndDateMsg = false;
	showFillBothDatesMsg = false;
	modalSchema: ModalWrapper = {
		title: 'internal_database.job_details',
		isSubmitButtonShown: false,
		isCloseButtonShown: false,
	};
	projectName = new TextBox({
		key: 'project_name',
		label: 'internal_database.project_name',
		placeholder: 'others.enter_v2',
	});
	position = new TextBox({
		key: 'position',
		label: 'internal_database.position',
		placeholder: 'internal_database.enter',
	});
	function = new TextBox({
		key: 'function',
		label: 'internal_database.function',
		placeholder: 'internal_database.enter',
	});
	duty = new TextBox({
		key: 'duty',
		label: 'internal_database.duty',
		placeholder: 'others.enter_v2',
	});
	projectLocation = new TextBox({
		key: 'project_location',
		label: 'internal_database.project_location',
		placeholder: 'others.enter_v2',
	});
	projectAssignedDate = new Datepicker({
		key: 'project_assigned_date',
		label: 'internal_database.pjt_assigned_date',
		placeholder: 'others.select',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	category: DynamicInput = {
		key: 'category',
		placeholder: 'others.select',
		label: 'internal_database.category',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.CATEGORY,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		options: [],
	};
	product: DynamicInput = {
		key: 'product',
		placeholder: 'others.select',
		label: 'internal_database.product',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.PRODUCT,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		options: [],
	};
	specialty: DynamicInput = {
		key: 'specialty',
		placeholder: 'others.select',
		label: 'internal_database.specialty',
		type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
		dropdown_values_key: DROPDOWN_VALUES.SPECIALTY,
		dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.INTERNAL_DATABASE,
		validations: {
			exists: false,
		},
		options: [],
	};
	recommendation: DynamicInput = {
		key: 'recommendation',
		placeholder: '',
		label: 'internal_database.recommendation',
		type: INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		validations: {
			exists: false,
		},
		options: [
			{
				_id: '1',
				option: 'yes',
				label: 'internal_database.yes',
			},
			{
				_id: '2',
				option: 'no',
				label: 'internal_database.no',
			},
		],
		config: {
			radioListClasses: 'flex-row mt-2',
		},
	};
	remark: DynamicInput = {
		key: 'remark',
		placeholder: 'others.enter_v2',
		label: 'internal_database.remark_recommendation',
		type: INPUT_BUILDER_TYPES.FREE_TEXT,
		validations: {
			exists: false,
		},
		options: [],
	};
	jobDetailsTimeFrameFrom = new Datepicker({
		key: 'job_details_time_frame_from',
		label: 'internal_database.time_frame',
		placeholder: 'internal_database.from',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	jobDetailsTimeFrameTo = new Datepicker({
		key: 'job_details_time_frame_to',
		label: 'internal_database.time_frame',
		placeholder: 'internal_database.to',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	projectCode = new TextBox({
		key: 'project_code',
		label: 'internal_database.project_code',
		placeholder: 'others.enter_v2',
	});
	vacation = new TextBox({
		key: 'vacation',
		label: 'internal_database.vacation_rotation',
		placeholder: 'others.enter_v2',

		type: 'number',
		validation: { min: 0 },
	});

	constructor(public modal: NgbActiveModal, private inputGeneratorService: InputsGeneratorService) {
		this.addControlsToForm();
	}

	ngAfterViewInit(): void {
		if (this.isEditMode && this.selectedItemForEdit) {
			const timeFrameFrom = this.selectedItemForEdit.job_details_time_frame_from;
			const timeFrameTo = this.selectedItemForEdit.job_details_time_frame_to;
			const projectAssignedDate = this.selectedItemForEdit.project_assigned_date;
			this.jobDetailsForm.patchValue({
				category: this.selectedItemForEdit?.category?._id,
				job_details_time_frame_from: timeFrameFrom ? generateDateObject(timeFrameFrom, true) : null,
				job_details_time_frame_to: timeFrameTo ? generateDateObject(timeFrameTo, true) : null,
				product: this.selectedItemForEdit?.product?._id,
				project_assigned_date: projectAssignedDate ? generateDateObject(projectAssignedDate, true) : null,
				project_code: this.selectedItemForEdit.project_code,
				project_location: this.selectedItemForEdit.project_location,
				project_name: this.selectedItemForEdit.project_name,
				recommendation: this.selectedItemForEdit.recommendation,
				remark: this.selectedItemForEdit.remark,
				specialty: this.selectedItemForEdit?.specialty?._id,
				vacation: this.selectedItemForEdit.vacation,
				position: this.selectedItemForEdit.position,
				function: this.selectedItemForEdit.function,
				duty: this.selectedItemForEdit.duty,
			});
			this.selectedCategoryName = this.selectedItemForEdit?.category?.name;
			this.selectedProductName = this.selectedItemForEdit?.product?.name;
			this.selectedSpecialtyName = this.selectedItemForEdit?.specialty?.name;
			this.showFormEmptyMsg = false;
			this.showStartDateShouldBeLessThanEndDateMsg = false;
			this.showFillBothDatesMsg = false;
		}
	}

	ngOnInit(): void {}

	addControlsToForm(): void {
		this.jobDetailsForm.addControl(
			this.projectName.key,
			this.inputGeneratorService.generateFormControl(this.projectName),
		);
		this.jobDetailsForm.addControl(
			this.projectLocation.key,
			this.inputGeneratorService.generateFormControl(this.projectLocation),
		);
		this.jobDetailsForm.addControl(
			this.projectAssignedDate.key,
			this.inputGeneratorService.generateFormControl(this.projectAssignedDate),
		);
		this.jobDetailsForm.addControl(
			this.jobDetailsTimeFrameFrom.key,
			this.inputGeneratorService.generateFormControl(this.jobDetailsTimeFrameFrom),
		);
		this.jobDetailsForm.addControl(
			this.jobDetailsTimeFrameTo.key,
			this.inputGeneratorService.generateFormControl(this.jobDetailsTimeFrameTo),
		);
		this.jobDetailsForm.addControl(
			this.projectCode.key,
			this.inputGeneratorService.generateFormControl(this.projectCode),
		);
		this.jobDetailsForm.addControl(
			this.vacation.key,
			this.inputGeneratorService.generateFormControl(this.vacation),
		);
		this.jobDetailsForm.addControl(
			this.function.key,
			this.inputGeneratorService.generateFormControl(this.function),
		);
		this.jobDetailsForm.addControl(
			this.position.key,
			this.inputGeneratorService.generateFormControl(this.position),
		);
		this.jobDetailsForm.addControl(this.duty.key, this.inputGeneratorService.generateFormControl(this.duty));

		this.form.addControl('jobDetailsForm', this.jobDetailsForm);
	}

	resetJobDetailsForm(): void {
		this.selectedCategoryName = '';
		this.selectedProductName = '';
		this.selectedSpecialtyName = '';
		this.selectedItemForEdit = undefined;
		this.jobDetailsForm.reset();
	}

	isFormEmpty(): boolean {
		const formValue = this.jobDetailsForm.value;
		return Object.values(formValue).every(value => !value);
	}

	timeFrameDatesValid(): boolean {
		const fromValue = this.jobDetailsForm.value.job_details_time_frame_from;
		const toValue = this.jobDetailsForm.value.job_details_time_frame_to;
		if (!fromValue && !toValue) {
			this.showFillBothDatesMsg = false;
			this.showStartDateShouldBeLessThanEndDateMsg = false;
			return true;
		}
		if ((!fromValue && toValue) || (fromValue && !toValue)) {
			this.showFillBothDatesMsg = true;
			this.showStartDateShouldBeLessThanEndDateMsg = false;
			return false;
		}
		this.showFillBothDatesMsg = false;
		const timeFrameFrom = fromNgbDateToDate(fromValue);
		const timeFrameTo = fromNgbDateToDate(toValue);
		this.showStartDateShouldBeLessThanEndDateMsg = timeFrameFrom >= timeFrameTo;
		return !this.showStartDateShouldBeLessThanEndDateMsg;
	}

	categoryChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.selectedCategoryName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	productChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.selectedProductName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	specialtyChanged(event: { event: { id: string; input: Dropdown } }): void {
		this.selectedSpecialtyName =
			event.event.input.options?.find(option => option.key === event.event.id)?.value || '';
	}

	onAddItem(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.jobDetailsForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			data: this.getItemDetails(),
		});
		this.resetJobDetailsForm();
	}

	onUpdateSelectedItem(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.jobDetailsForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		this.modal.close({
			editMode: this.isEditMode,
			indexOfItemForEdit: this.indexOfItemForEdit,
			data: this.getItemDetails(),
		});
		this.resetJobDetailsForm();
	}

	getItemDetails(): JobDetailsItem {
		const formValue = this.jobDetailsForm.value;
		const timeFrameFrom = formValue.job_details_time_frame_from;
		const timeFrameTo = formValue.job_details_time_frame_to;
		const projectAssignedDate = formValue.project_assigned_date;
		return {
			category: { _id: formValue.category, name: this.selectedCategoryName },
			job_details_time_frame_from: timeFrameFrom ? fromNgbDateToDate(timeFrameFrom) : null,
			job_details_time_frame_to: timeFrameTo ? fromNgbDateToDate(timeFrameTo) : null,
			product: { _id: formValue.product, name: this.selectedProductName },
			project_assigned_date: projectAssignedDate ? fromNgbDateToDate(projectAssignedDate) : null,
			project_code: formValue.project_code,
			project_location: formValue.project_location,
			project_name: formValue.project_name,
			recommendation: formValue.recommendation,
			remark: formValue.remark,
			specialty: { _id: formValue.specialty, name: this.selectedSpecialtyName },
			vacation: formValue.vacation,
			function: formValue.function,
			position: formValue.position,
			duty: formValue.duty,
		};
	}
}
