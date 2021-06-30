import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-accept-reject-profile-modal',
	templateUrl: './accept-reject-profile-modal.component.html',
	styleUrls: ['./accept-reject-profile-modal.component.scss'],
})
export class AcceptRejectProfileModalComponent implements OnInit {
	@Input() title = '';
	@Input() textAreaLabel = '';
	formGroup = new FormGroup({});
	comment!: InputBase<string>;

	constructor(private inputsGenerator: InputsGeneratorService, public modal: NgbActiveModal) {}

	ngOnInit(): void {
		this.comment = new TextArea({
			key: 'comment',
			label: this.textAreaLabel,
			config: {
				rows: 5,
			},
			validation: { required: true, min: 10, max: 255 },
		});
		this.formGroup.addControl(this.comment.key, this.inputsGenerator.generateFormControl(this.comment));
	}
}
