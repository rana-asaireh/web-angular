import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { InputBuilderService } from '@shared/components/input-builder/input-builder.service';
import { scrollToFirstInvalidControl } from '@shared/utilities/scroll-to';

@Component({
	selector: 'hyr-form-builder-input-config-modal',
	templateUrl: './form-builder-input-config-modal.component.html',
	styleUrls: ['./form-builder-input-config-modal.component.scss'],
})
export class FormBuilderInputConfigModalComponent implements OnInit {
	@Input() inputData: DynamicInput | undefined;
	@Input() showValidations = false;
	@Input() isInputRequired = true;
	@Output() formSubmitted = new EventEmitter<any>();
	formGroup: FormGroup = new FormGroup({});

	constructor(public activeModal: NgbActiveModal, private inputBuilderService: InputBuilderService) {}

	ngOnInit(): void {}

	submitInput(): void {
		this.formGroup.markAllAsTouched();
		scrollToFirstInvalidControl();
		if (this.formGroup.valid) {
			this.activeModal.close({
				value: this.inputBuilderService.formatPayLoad(this.formGroup),
			});
		}
	}
}
