import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextArea } from '../form-inputs/components/textarea/textarea';
import { InputBase } from '../form-inputs/input-base';
import { InputsGeneratorService } from '../form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-reason-input-modal',
	templateUrl: './reason-input-modal.component.html',
	styleUrls: ['./reason-input-modal.component.scss'],
})
export class ReasonInputModalComponent implements OnInit {
	@Input() config = {
		labels: {
			modalTitle: '',
			textAreaLabel: '',
			confirmButtonLabel: '',
			cancelButtonLabel: '',
		},
		validation: {},
	};
	@Output() confirm = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	formGroup = new FormGroup({});
	comment!: InputBase<string>;

	constructor(private inputsGenerator: InputsGeneratorService, public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.comment = new TextArea({
			key: 'comment',
			label: this.config.labels.textAreaLabel,
			config: {
				rows: 5,
			},
			validation: this.config.validation,
		});
		this.formGroup.addControl(this.comment.key, this.inputsGenerator.generateFormControl(this.comment));
	}

	confirmClicked(): void {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.valid) {
			this.modal.close(this.formGroup.value.comment);
			this.confirm.emit(this.formGroup.value.comment);
		}
	}

	closeClicked(): void {
		this.modal.dismiss();
		this.closeModal.emit();
	}
}
