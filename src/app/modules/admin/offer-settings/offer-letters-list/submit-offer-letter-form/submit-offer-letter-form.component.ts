import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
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
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';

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
	name!: DynamicInput;
	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	offerLetterTypeService = {
		[this.OFFER_LETTER_TYPES.OFFER_LETTER]: this.offerLetterService,
		[this.OFFER_LETTER_TYPES.ROUTING_DOCS]: this.routingDocService,
	};
	salaryScaleLevelsSchemas: DynamicInput[] = [];
	checklistVariables: string[] = [];
	editorInput: DynamicInput = {
		key: 'content',
		label: '',
		type: INPUT_BUILDER_TYPES.EDITOR,
		validations: { exists: true },
	};

	constructor(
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
		this.initializeNameTextBox();
	}

	initializeNameTextBox(): void {
		this.name = {
			key: 'name',
			label: `settings.offer_settings.${
				this.offerType === OFFER_LETTER_TYPES.OFFER_LETTER ? 'name_offer_letter' : 'name_routing_doc_v1'
			}`,
			type: INPUT_BUILDER_TYPES.TEXT_INPUT,
			validations: { exists: true },
		};
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes?.offerLetterItemDetails?.currentValue) {
			this.patchFormControls();
		}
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

	patchFormControls(): void {
		// fill data in update case
		if (this.offerLetterItemDetails.name) {
			this.formGroup.patchValue(this.offerLetterItemDetails);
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

	preview(): void {
		const modalRef = this.modalService.open(OfferLetterPreviewModalComponent, {
			size: 'xl',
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
			content: formGroupValue.content,
			...(units.length && { salary_scale_units: units }),
		});
	}

	goBack(): void {
		this.location.back();
	}
}
