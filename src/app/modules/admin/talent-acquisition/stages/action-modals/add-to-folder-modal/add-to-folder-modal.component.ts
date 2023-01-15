import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Folder, FoldersList } from '@shared/models/folder.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit {
	@Input() applicantId = '';
	@Input() folderList!: FoldersList;
	@ViewChild('createNewFolderModal') createNewFolderModal: any;
	@Output() addToFolder = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Output() createFolder = new EventEmitter<any>();
	@Output() folderDeleted = new EventEmitter<any>();
	@Output() folderUpdated = new EventEmitter<any>();
	@Output() pageChanged = new EventEmitter<any>();
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.add_to_folder',
		submitLabel: 'talent_acquisition.move',
	};
	modalSchema2: ModalWrapper = {
		title: 'talent_acquisition.folder',
	};
	selectedFolderId = '';
	folderToEditId = '';
	showNoSelectedFolderMsg = false;
	form = new FormGroup({});
	folderName: TextBox = new TextBox({
		key: 'folderName',
		label: 'talent_acquisition.folder_name',
		placeholder: '',
		validation: { required: true },
	});
	createNewFolderModalReference: NgbModalRef | null = null;

	constructor(private inputsGeneratorService: InputsGeneratorService, private modalService: NgbModal) {}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
	}

	openCreateNewFolder(): void {
		this.createNewFolderModalReference = this.modalService.open(this.createNewFolderModal, { centered: true });
	}

	onSubmitNewFolder(): void {
		if (this.form.valid) {
			this.createFolder.emit({ name: this.form.value.folderName });
			this.closeCreateNewFolderPopup();
		}
	}

	closeCreateNewFolderPopup(): void {
		this.form.controls.folderName.setValue('');
		this.form.controls.folderName.markAsPristine();
		this.form.controls.folderName.markAsUntouched();
		this.createNewFolderModalReference?.dismiss();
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

	onClose(): void {
		this.closeModal.emit();
	}
}
