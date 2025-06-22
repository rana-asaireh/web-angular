import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FileUpload } from '@shared/components/form-inputs/components/file-upload/file-upload';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-import-users-modal',
	templateUrl: './import-users-modal.component.html',
	styleUrls: ['./import-users-modal.component.scss'],
})
export class ImportUsersModalComponent implements OnInit {
	public form: FormGroup = new FormGroup({});
	modalSchema!: ModalWrapper;
	users: InputBase<string> = new FileUpload({
		key: 'users',
		type: 'file',
		label: '',
		config: { fileUploadType: 'drag', accept: '.xlsx,.xls' },
		validation: { required: true },
	});

	constructor(private inputsGenerator: InputsGeneratorService, private ref: ChangeDetectorRef) {}

	ngOnInit(): void {
		this.modalSchema = {
			title: 'talent_acquisition.import_users',
			submitLabel: 'others.done',
			type: 'submit',
			isHeaderWithBorder: true,
			withPadding: false,
		};
	}

	generateInputs(): void {
		this.form = this.inputsGenerator.generateFormGroup([this.users]);
		this.ref.detectChanges();
	}
}
