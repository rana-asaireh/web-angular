import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Folder } from '@shared/models/folder.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit, OnChanges {
	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
		private translate: TranslateService,
	) {}

	@Input() applicantId = '';
	@Input() folderList: any = {};
	@ViewChild('createNewFolderModal') createNewFolderModal: any;

	@Output() addToFolder = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Output() createFolder = new EventEmitter<any>();
	@Output() folderDeleted = new EventEmitter<any>();
	@Output() folderUpdated = new EventEmitter<any>();
	@Output() pageChanged = new EventEmitter<any>();
	pagination: Pagination = getPaginationInitials();
	selectedFolderId = '';
	folderToEditId = '';
	showNoSelectedFolderMsg = false;
	editFolder = false;
	form = new FormGroup({});
	folderName: TextBox = new TextBox({
		key: 'folderName',
		label: 'talent_acquisition.folder_name',
		placeholder: '',
		validation: { required: true },
		config: {},
	});
	createNewFolderModalReference: NgbModalRef | null = null;

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.folderList) {
			this.setPagination(this.folderList.page, this.folderList.totalDocs, this.folderList.limit);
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
		} else {
			this.pagination = getPaginationInitials();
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
		if (this.editFolder) {
			// rename folder
			this.folderUpdated.emit({ folderId: this.folderToEditId, name: this.form.value.folderName });
			this.folderToEditId = '';
			this.editFolder = false;
		} else {
			this.createFolder.emit({ name: this.form.value.folderName });
		}
		this.closeCreateNewFolderPopup();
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

	deleteFolder(folder: Folder): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translate.instant(
			'talent_acquisition.delete_folder_confirmation_title',
		);
		modalReference.componentInstance.body = this.translate.instant(
			'talent_acquisition.delete_folder_confirmation_body',
		);
		modalReference.result
			.then(() => {
				// delete folder
				this.folderDeleted.emit(folder._id);
				this.selectedFolderId = '';
			})
			.catch(() => {});
	}

	renameFolder(folder: Folder): void {
		this.selectedFolderId = '';
		this.editFolder = true;
		this.form.controls.folderName.setValue(folder.name);
		this.folderToEditId = folder._id;
		this.openCreateNewFolder();
	}
}
