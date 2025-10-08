import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { InputBuilderService } from '../input-builder.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';

import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-input-builder-modal',
	templateUrl: './input-builder-modal.component.html',
	styleUrls: ['./input-builder-modal.component.scss'],
})
export class InputBuilderModalComponent implements OnInit {
	@Input() inputData: DynamicInput | undefined;
	@Input() hideMainFields = false;
	@Input() showValidations = false;
	@Input() showFilterConfig = false;
	@Input() showDisabledFromIntegration = false;
	@Input() showDependency = false;
	@Input() showHint = false;
	@Input() showWithComment = true;
	@Input() showWithBar = false;
	@Input() isInputRequired = true;
	@Input() formFields: DynamicInput[] | undefined;
	@Input() excludedDropdownOptions: string[] = [];
	@Input() availableInputTypes: string[] = [
		INPUT_BUILDER_TYPES.TEXT_INPUT,
		INPUT_BUILDER_TYPES.SINGLE_CHOICES,
		INPUT_BUILDER_TYPES.MULTIPLE_CHOICES,
	];
	@Input() action = 'create';
	@Input() showNumberOfCharacters = false;
	@Input() showIsSensitiveDataCheckbox = false;
	@Input() showVisibilityConfiguration = true;
	@Input() showPrefix = false;
	@Input() disableOnEdit = false;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	constructor(
		public activeModal: NgbActiveModal,
		private inputBuilderService: InputBuilderService,
		private toastService: ToastService,
		private translate: TranslateService,
	) {}

	ngOnInit(): void {
		if (this.inputData && this.inputData.label) {
			this.action = 'update';
		}

		this.modalSchema = {
			title:
				this.action === 'create' ? 'settings.form_builder.add_new_input' : 'settings.form_builder.update_input',
			submitLabel: this.action === 'create' ? 'others.create' : 'others.update',
		};
	}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		if (
			!this.inputBuilderService.formatPayLoad(this.formGroup).dependency?.length ||
			(this.inputBuilderService.formatPayLoad(this.formGroup).dependency?.length &&
				this.inputBuilderService.checkIfAllDependenciesAreValid(this.formGroup.value.dependency))
		) {
			if (this.formGroup.valid) {
				this.activeModal.close({
					value: this.inputBuilderService.formatPayLoad(
						this.formGroup,
						this.inputData,
						false,
						false,
						[],
						this.showHint,
					),
					action: this.action,
				});
			}
		} else {
			this.toastService.show(
				this.translate.instant('settings.form_builder.please_make_sure_all_dependencies_are_valid'),
				{
					classname: 'bg-danger text-light',
				},
			);
		}
	}
}
