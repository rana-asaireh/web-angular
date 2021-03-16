import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Folder } from '@shared/models/folder.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit {
	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	@Input() applicantId = '';
	@Input() folderList: Folder[] = [];
	@Output() addToFolder = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Output() createFolder = new EventEmitter<any>();

	selectedFolderId = '';
	showCreateFolderForm = false;
	showNoSelectedFolderMsg = false;
	form = new FormGroup({});
	folderName: TextBox = new TextBox({
		key: 'folderName',
		label: 'talent_acquisition.folder_name',
		placeholder: '',
		validation: { required: true },
		config: {},
	});

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
	}

	createNewFolder(): void {
		this.showCreateFolderForm = true;
	}

	onSubmitNewFolder(): void {
		this.createFolder.emit({ name: this.form.value.folderName });
		this.hideCreateNewFolderForm();
	}

	hideCreateNewFolderForm(): void {
		this.form.controls.folderName.setValue('');
		this.form.controls.folderName.markAsPristine();
		this.form.controls.folderName.markAsUntouched();
		this.showCreateFolderForm = false;
	}

	folderCLicked(folder: Folder): void {
		this.selectedFolderId = folder._id;
		this.showNoSelectedFolderMsg = false;
	}

	moveToFolder(): void {
		if (this.selectedFolderId === '') {
			this.showNoSelectedFolderMsg = true;
			return;
		}
		this.addToFolder.emit({ applicantId: this.applicantId, folderId: this.selectedFolderId });
	}
}
