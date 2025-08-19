import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { OfferLetterService } from '../../offer-letter/service/offer-letter.service';
import { OfferLetter, OfferLettersType, OfferLetterVariables } from '@shared/models/offer-letter';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';
import { RoutingDocService } from '../../routing-docs/service/routing-doc.service';
import { Location } from '@angular/common';
import { SalaryScaleLevel } from '@shared/models/salary-scale.model';
import { SalaryRangeService } from '../../salary-scale/salary-range/salary-range.service';
import { OFFER_LETTER_VARIABLE_TYPE } from '@shared/constants/general';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { StagesBuilderService } from '@modules/admin/stages-builder/stages-builder.service';
import { OfferLetterPreviewModalComponent } from '../offer-letter-preview-modal/offer-letter-preview-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-submit-offer-letter-form',
	templateUrl: './submit-offer-letter-form.component.html',
	styleUrls: ['./submit-offer-letter-form.component.scss'],
})
export class SubmitOfferLetterFormComponent implements OnInit, OnChanges {
	@Input() offerType!: OfferLettersType;
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() salaryScaleLevels: SalaryScaleLevel[] = [];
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
	name: InputBase<string> | undefined;
	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	offerLetterTypeService = {
		[this.OFFER_LETTER_TYPES.OFFER_LETTER]: this.offerLetterService,
		[this.OFFER_LETTER_TYPES.ROUTING_DOCS]: this.routingDocService,
	};
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	checklistVariables: string[] = [];

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private offerLetterService: OfferLetterService,
		private routingDocService: RoutingDocService,
		private location: Location,
		public salaryRangeService: SalaryRangeService,
		private modalService: NgbModal,
		private stagesBuilderService: StagesBuilderService,
	) {}
	ngOnInit(): void {
		this.getVariables();
		this.getChecklistVariables();
	}

	ngOnChanges(): void {
		this.generateFormControls();
		if (this.salaryScaleLevels?.length) {
			this.generateSalaryScaleLevels();
		}
	}

	generateSalaryScaleLevels(): void {
		this.salaryScaleLevelsSchemas = this.salaryRangeService.generateSalaryScaleLevels({
			salaryScaleLevels: this.salaryScaleLevels,
			selectedUnits: this.offerLetterItemDetails.salary_scale_units,
			formGroup: this.formGroup,
			controlName: 'salary_scale_units',
		});
	}

	get salaryScaleLevelsFormGroup(): FormGroup {
		return this.formGroup.get('salary_scale_units') as FormGroup;
	}

	generateFormControls(): void {
		this.name = new TextBox({
			key: 'name',
			label: `settings.offer_settings.${
				this.offerType === OFFER_LETTER_TYPES.OFFER_LETTER ? 'name_offer_letter' : 'name_routing_doc_v1'
			}`,
			placeholder: 'others.enter_v2',
			validation: {
				required: true,
			},
		});

		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		// fill data in update case
		if (this.offerLetterItemDetails.name) {
			this.formGroup.controls.name.patchValue(this.offerLetterItemDetails.name);
			this.formGroup.patchValue(this.offerLetterItemDetails);
		}
		// fill data in update case
		if (this.offerLetterItemDetails.content) {
			this.editorContent = this.offerLetterItemDetails.content;
		}
	}

	getVariables(): void {
		this.offerLetterService
			.getVariables(
				this.offerType === OFFER_LETTER_TYPES.OFFER_LETTER
					? OFFER_LETTER_VARIABLE_TYPE.OFFER
					: OFFER_LETTER_VARIABLE_TYPE.ROUTING_DOC,
			)
			.subscribe((data: OfferLetterVariables[]) => {
				this.offerLetterVariables = data.map((item: any) => {
					return {
						_id: item._id,
						name: '${' + item.name + '}',
						description: item.description,
					} as OfferLetterVariables;
				});
			});
	}

	getChecklistVariables(): void {
		this.stagesBuilderService.getChecklistVariables().subscribe((variables: string[]) => {
			this.checklistVariables = variables;
		});
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	preview(): void {
		const modalRef = this.modalService.open(OfferLetterPreviewModalComponent, {
			size: 'xl',
			centered: true,
			scrollable: true,
		});
		modalRef.componentInstance.offerLetterItem = this.offerLetterItemDetails;
	}

	onSubmit(): void {
		const formGroupValue = this.formGroup.value;
		const units =
			this.offerType === OFFER_LETTER_TYPES.OFFER_LETTER
				? this.salaryRangeService.getSelectedUnitsFromFormValue({
						salaryScaleUnitsformGroupValue: formGroupValue.salary_scale_units,
						salaryScaleLevels: this.salaryScaleLevels,
				  })
				: [];

		this.formSubmitted.emit({
			name: formGroupValue.name,
			content: this.editorContent,
			...(units.length && { salary_scale_units: units }),
		});
	}

	goBack(): void {
		this.location.back();
	}
}
