import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { Datepicker } from '@shared/components/form-inputs/components/datepicker/datepicker';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { DROPDOWN_VALUES, DROPDOWN_VALUES_SECTION_TYPES, INPUT_BUILDER_TYPES } from '@shared/constants';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { JobDetailsItem } from '@shared/models/internal-database.model';
import { fromNgbDateToDate, generateDateObject } from '@shared/utilities/dates';

@Component({
	selector: 'hyr-employee-job-details-form',
	templateUrl: './employee-job-details-form.component.html',
	styleUrls: ['./employee-job-details-form.component.scss'],
})
export class EmployeeJobDetailsFormComponent implements OnInit {
	@Input() form: FormGroup = new FormGroup({});
	@Input() isEditMode = false;
	@Input() jobDetailsItems: JobDetailsItem[] = [];
	jobDetailsForm: FormGroup = new FormGroup({});
	lastSelectedCategoryName = '';
	lastSelectedProductName = '';
	lastSelectedSpecialtyName = '';
	jobDetailsItemToEdit: any;
	public tableCollapsed = false;
	showFormEmptyMsg = false;
	showStartDateShouldBeLessThanEndDateMsg = false;
	showFillBothDatesMsg = false;

	projectName = new TextBox({
		key: 'project_name',
		label: 'internal_database.project_name',
	});
	projectLocation = new TextBox({
		key: 'project_location',
		label: 'internal_database.project_location',
	});
	projectAssignedDate = new Datepicker({
		key: 'project_assigned_date',
		label: 'internal_database.pjt_assigned_date',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	category: DynamicInput = {
		key: 'category',
		placeholder: '',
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
		placeholder: '',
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
		placeholder: '',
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
		placeholder: '',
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
		label: '',
		placeholder: 'internal_database.to',
		value: '',
		config: {
			defaultEmpty: true,
		},
	});
	projectCode = new TextBox({
		key: 'project_code',
		label: 'internal_database.project_code',
	});
	vacation = new TextBox({
		key: 'vacation',
		label: 'internal_database.vacation_rotation',
		type: 'number',
		validation: { min: 0 },
	});

	constructor(
		private inputGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
		private translateService: TranslateService,
	) {}

	ngOnInit(): void {
		if (this.isEditMode) {
			this.addControlsToForm();
		}
	}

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

		this.form.addControl('jobDetailsForm', this.jobDetailsForm);
	}

	resetJobDetailsForm(): void {
		this.lastSelectedCategoryName = '';
		this.lastSelectedProductName = '';
		this.lastSelectedSpecialtyName = '';
		this.jobDetailsItemToEdit = undefined;
		this.jobDetailsForm.reset();
	}

	addMore(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.jobDetailsForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		const formValue = this.jobDetailsForm.value;
		const timeFrameFrom = formValue.job_details_time_frame_from;
		const timeFrameTo = formValue.job_details_time_frame_to;
		const projectAssignedDate = formValue.project_assigned_date;
		this.jobDetailsItems.push({
			category: { _id: formValue.category, name: this.lastSelectedCategoryName },
			job_details_time_frame_from: timeFrameFrom ? fromNgbDateToDate(timeFrameFrom) : null,
			job_details_time_frame_to: timeFrameTo ? fromNgbDateToDate(timeFrameTo) : null,
			product: { _id: formValue.product, name: this.lastSelectedProductName },
			project_assigned_date: projectAssignedDate ? fromNgbDateToDate(projectAssignedDate) : null,
			project_code: formValue.project_code,
			project_location: formValue.project_location,
			project_name: formValue.project_name,
			recommendation: formValue.recommendation,
			remark: formValue.remark,
			specialty: { _id: formValue.specialty, name: this.lastSelectedSpecialtyName },
			vacation: formValue.vacation,
		});
		this.resetJobDetailsForm();
	}

	isFormEmpty(): boolean {
		const formValue = this.jobDetailsForm.value;
		return !!Object.values(formValue).reduce((total, value) => total && !value, true);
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

	categoryChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedCategoryName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	productChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedProductName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	specialtyChanged(event: { id: string; input: Dropdown }): void {
		this.lastSelectedSpecialtyName = event.input.options?.find(option => option.key === event.id)?.value || '';
	}

	onEdit(index: number): void {
		this.jobDetailsItemToEdit = this.jobDetailsItems[index];
		const timeFrameFrom = this.jobDetailsItemToEdit.job_details_time_frame_from;
		const timeFrameTo = this.jobDetailsItemToEdit.job_details_time_frame_to;
		const projectAssignedDate = this.jobDetailsItemToEdit.project_assigned_date;
		this.jobDetailsForm.patchValue({
			category: this.jobDetailsItemToEdit.category._id,
			job_details_time_frame_from: timeFrameFrom ? generateDateObject(timeFrameFrom, true) : null,
			job_details_time_frame_to: timeFrameTo ? generateDateObject(timeFrameTo, true) : null,
			product: this.jobDetailsItemToEdit.product._id,
			project_assigned_date: projectAssignedDate ? generateDateObject(projectAssignedDate, true) : null,
			project_code: this.jobDetailsItemToEdit.project_code,
			project_location: this.jobDetailsItemToEdit.project_location,
			project_name: this.jobDetailsItemToEdit.project_name,
			recommendation: this.jobDetailsItemToEdit.recommendation,
			remark: this.jobDetailsItemToEdit.remark,
			specialty: this.jobDetailsItemToEdit.specialty._id,
			vacation: this.jobDetailsItemToEdit.vacation,
		});
		this.lastSelectedCategoryName = this.jobDetailsItemToEdit.category.name;
		this.lastSelectedProductName = this.jobDetailsItemToEdit.product.name;
		this.lastSelectedSpecialtyName = this.jobDetailsItemToEdit.specialty.name;
		this.showFormEmptyMsg = false;
		this.showStartDateShouldBeLessThanEndDateMsg = false;
		this.showFillBothDatesMsg = false;
	}

	onDelete(index: number): void {
		const modal = this.modalService.open(ModalComponent);
		modal.componentInstance.body = this.translateService.instant('internal_database.remove_item_confirmation');
		modal.result.then(
			() => {
				if (this.jobDetailsItemToEdit === this.jobDetailsItems[index]) {
					this.resetJobDetailsForm();
				}
				this.jobDetailsItems.splice(index, 1);
			},
			() => {},
		);
	}

	updateSelectedItem(): void {
		this.showFormEmptyMsg = this.isFormEmpty();
		if (this.showFormEmptyMsg || !this.jobDetailsForm.valid || !this.timeFrameDatesValid()) {
			return;
		}
		if (this.jobDetailsItemToEdit) {
			const formValue = this.jobDetailsForm.value;
			const timeFrameFrom = formValue.job_details_time_frame_from;
			const timeFrameTo = formValue.job_details_time_frame_to;
			const projectAssignedDate = formValue.project_assigned_date;

			this.jobDetailsItemToEdit.category._id = formValue.category;
			this.jobDetailsItemToEdit.category.name = this.lastSelectedCategoryName;

			this.jobDetailsItemToEdit.job_details_time_frame_from = timeFrameFrom
				? fromNgbDateToDate(timeFrameFrom)
				: null;
			this.jobDetailsItemToEdit.job_details_time_frame_to = timeFrameTo ? fromNgbDateToDate(timeFrameTo) : null;

			this.jobDetailsItemToEdit.product._id = formValue.product;
			this.jobDetailsItemToEdit.product.name = this.lastSelectedProductName;

			this.jobDetailsItemToEdit.project_assigned_date = projectAssignedDate
				? fromNgbDateToDate(projectAssignedDate)
				: null;
			this.jobDetailsItemToEdit.project_code = formValue.project_code;
			this.jobDetailsItemToEdit.project_location = formValue.project_location;
			this.jobDetailsItemToEdit.project_name = formValue.project_name;
			this.jobDetailsItemToEdit.recommendation = formValue.recommendation;
			this.jobDetailsItemToEdit.remark = formValue.remark;
			this.jobDetailsItemToEdit.vacation = formValue.vacation;

			this.jobDetailsItemToEdit.specialty._id = formValue.specialty;
			this.jobDetailsItemToEdit.specialty.name = this.lastSelectedSpecialtyName;

			this.resetJobDetailsForm();
		}
	}
}
