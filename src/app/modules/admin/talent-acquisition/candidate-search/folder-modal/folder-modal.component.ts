import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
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
		placeholder: 'others.enter_v2',
		type: INPUT_BUILDER_TYPES.TEXT_INPUT,
		label: 'talent_acquisition.folder_name_v1',
		validations: {
			exists: true,
		},
	};

	modalSchema: ModalWrapper = {
		title: 'settings.dropdown_values.update',
		type: 'submit',
	};
	constructor(public modal: NgbActiveModal, private translateService: TranslateService) {}

	ngOnInit() {
		if (this.folder) {
			this.folderName.answer = [this.folder?.name];
		} else {
			this.modalSchema.submitLabel = 'others.create';
			this.modalSchema.title = this.translateService.instant(
				'settings.dropdown_values.create_new_dropdown_value',
				{
					dropdown_value: this.translateService.instant('talent_acquisition.folder'),
				},
			);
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
