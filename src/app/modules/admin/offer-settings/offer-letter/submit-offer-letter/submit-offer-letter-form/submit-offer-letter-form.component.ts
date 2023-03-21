import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OfferLetterService } from '../../service/offer-letter.service';
import { OfferLetter, OfferLetterVariables } from '@shared/models/offer-letter';
import { Radio } from '@shared/components/form-inputs/components/radio/radio';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { EditorService } from '@shared/components/editor/editor.service';
import { downloadFile } from '@shared/utilities/download-file';
import { apiPaths } from '@shared/api-paths';
import { DOC_EXTENSIONS } from '@shared/constants/inputs';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { Dropdown } from '@shared/components/form-inputs/components/dropdown/dropdown';
import { SalaryRangeService } from '../../../salary-scale/salary-range/salary-range.service';

@Component({
	selector: 'hyr-submit-offer-letter-form',
	templateUrl: './submit-offer-letter-form.component.html',
	styleUrls: ['./submit-offer-letter-form.component.scss'],
})
export class SubmitOfferLetterFormComponent implements OnChanges {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() levels: SalaryScaleLevel[] = [];
	@Output() previewClicked = new EventEmitter<any>();
	@Output() formSubmitted = new EventEmitter<any>();
	@Input() isLoading = false;
	@Input() action = 'create';
	editorContent = '';
	offerLetterVariables!: OfferLetterVariables[];
	// will be available on update
	@Input() offerLetterNameVal = '';
	@Input() offerLetterItemDetails: OfferLetter = {
		_id: '',
		name: '',
		content: '',
		deleted: false,
	};
	levelSchemas: Dropdown<{}>[] = [];
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.offer_settings.name_offer_letter',
		placeholder: 'settings.offer_settings.name_offer_letter',
		validation: {
			required: true,
		},
	});

	templateType = new Radio({
		key: 'is_document',
		label: 'settings.offer_settings.offer_type',
		value: false,
		config: {
			classes: 'align-items-baseline',
			values: [
				{
					value: false,
					label: '.text',
				},
				{
					value: true,
					label: '.document',
				},
			],
		},
		validation: { required: true },
	});

	upload: InputBase = new FileUpload({
		key: 'document',
		label: 'settings.offer_settings.offer_letter_document',
		validation: { required: false },
		config: {
			persist: true,
			hideInnerLabel: true,
			accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
			extensions: DOC_EXTENSIONS,
			icon: 'upload_file',
			classes: 'text-primary fs-40',
			subHint: 'job_seeker.maximum_upload_3_mb',
			fileMaxSize: 3,
			showPreviewContainer: true,
			showPreviewFile: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private offerLetterService: OfferLetterService,
		public editorService: EditorService,
		private salaryRangeService: SalaryRangeService,
	) {}

	ngOnChanges(): void {
		if (this.levels?.length) {
			this.levelSchemas = this.salaryRangeService.buildForm({ levels: this.levels, formGroup: this.formGroup });
		}
		if (!this.offerLetterVariables) {
			this.getVariables();
		}
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.formGroup.addControl('is_document', this.inputsGenerator.generateFormControl(this.templateType));
		this.formGroup.addControl('document', this.inputsGenerator.generateFormControl(this.upload));
		// fill data in update case
		if (this.offerLetterItemDetails.name) {
			this.formGroup.controls.name.patchValue(this.offerLetterItemDetails.name);
			this.formGroup.patchValue(this.offerLetterItemDetails);
		}
		// fill data in update case
		if (this.offerLetterItemDetails.content) {
			this.editorContent = this.offerLetterItemDetails.content;
		}

		if (!this.offerLetterItemDetails.is_document) {
			this.formGroup.get('is_document')?.patchValue(false);
		}
		if (this.offerLetterItemDetails?.salary_scale_units && this.levels?.length) {
			setTimeout(() => {
				const formData = this.salaryRangeService.generateSalaryScaleUnitsFromData({
					levels: this.levels,
					levelSchemas: this.levelSchemas,
					formGroup: this.formGroup,
					selectedUnits: this.offerLetterItemDetails.salary_scale_units || [],
				});
				this.formGroup.patchValue(formData);
			});
		}
	}

	onLevelChanged(index: number): void {
		this.levelSchemas = this.salaryRangeService.onLevelChanged({
			index,
			formGroup: this.formGroup,
			levels: this.levels,
			levelSchemas: this.levelSchemas,
		});
	}

	getVariables(): void {
		this.offerLetterService.getVariables().subscribe((data: OfferLetterVariables[]) => {
			this.offerLetterVariables = data.map((item: any) => {
				return {
					_id: item._id,
					name: '${' + item.name + '}',
					description: item.description,
				} as OfferLetterVariables;
			});
		});
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	preview(): void {
		if (this.type?.value) {
			if (this.formGroup?.value?.document) {
				downloadFile(
					apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(this.formGroup?.value?.document)),
				);
			}
			return;
		}
		this.offerLetterItemDetails.name = this.formGroup.value.name;

		// format preview before to fix bullets directions
		const editorContent = document.createElement('div');
		editorContent.innerHTML = this.editorContent;
		this.offerLetterItemDetails.content = editorContent.innerHTML;
		this.previewClicked.emit();
	}

	onSubmit(): void {
		if (!this.type?.value) {
			this.formGroup.value.content = this.editorContent;
		} else if (this.type?.value) {
			delete this.formGroup.value.content;
		}
		const units = this.levels
			.map(level => {
				return this.formGroup.value[this.salaryRangeService.getLevelControlName(level)];
			})
			.filter((unit: string) => unit);
		this.formSubmitted.emit({ ...this.formGroup.value, ...(units.length && { salary_scale_units: units }) });
	}

	get type(): FormControl {
		return this.formGroup.get('is_document') as FormControl;
	}
}
