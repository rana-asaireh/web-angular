import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Folder, FoldersList } from '@shared/models/folder.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Pagination } from '@shared/models/pagination.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { getPaginationInitials } from '@shared/constants/general';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit, OnChanges {
	constructor(private inputsGeneratorService: InputsGeneratorService, private modalService: NgbModal) {}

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
		isCloseButtonShown: false,
	};
	modalSchema2: ModalWrapper = {
		title: 'talent_acquisition.folder',
		submitLabel: 'talent_acquisition.save',
		isCloseButtonShown: false,
	};
	pagination: Pagination = getPaginationInitials();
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

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.folderList) {
			this.setPagination(this.folderList.page || 0, this.folderList.totalDocs || 0, this.folderList.limit || 0);
		}
	}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.pageChanged.emit(this.pagination.page);
	}

	openCreateNewFolder(): void {
		this.createNewFolderModalReference = this.modalService.open(this.createNewFolderModal);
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
}
