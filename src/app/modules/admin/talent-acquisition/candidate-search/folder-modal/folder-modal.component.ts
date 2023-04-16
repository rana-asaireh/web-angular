import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Folder } from '@shared/models/folder.model';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-folder-modal',
	templateUrl: './folder-modal.component.html',
	styleUrls: ['./folder-modal.component.scss'],
})
export class FolderModalComponent implements OnInit {
	@Input() folder!: Folder;
	form = new FormGroup({});
	folderName: DynamicInput = {
		key: 'folderName',
		value: '',
		placeholder: 'others.enter',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'talent_acquisition.folder_name',
		validations: {
			exists: true,
		},
	};

	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.edit_folder',
		type: 'submit',
	};
	constructor(public modal: NgbActiveModal) {}

	ngOnInit() {
		if (this.folder) {
			this.folderName.answer = [this.folder?.name];
		} else {
			this.modalSchema.submitLabel = 'talent_acquisition.create_new';
			this.modalSchema.title = 'talent_acquisition.create_new_folder';
		}
	}

	onSubmit(): void {
		this.form.markAllAsTouched();
		if (this.form.valid) {
			{
				let payload: { name: string; _id?: string };
				if (this.folder) {
					payload = {
						_id: this.folder._id,
						name: this.form.value.folderName.trim(),
					};
				} else {
					payload = {
						name: this.form.value.folderName.trim(),
					};
				}
				this.modal.close(payload);
			}
		}
	}
}
