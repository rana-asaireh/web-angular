import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Folder, FoldersList } from '@shared/models/folder.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants/general';
import { FoldersService } from 'src/app/modules/admin/talent-acquisition/folders/folders.service';
@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnChanges, OnInit {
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
		title: 'talent_acquisition.add_to_folder_key',
		submitLabel: 'talent_acquisition.move',
		scrollable: false,
	};
	modalSchema2: ModalWrapper = {
		title: 'talent_acquisition.folder',
	};
	pagination: Pagination = getPaginationInitials();
	selectedFolderId = '';
	selectedFolderIndex = 0;
	folderToEditId = '';
	showNoSelectedFolderMsg = false;
	form = new FormGroup({});
	folderName: TextBox = new TextBox({
		key: 'folderName',
		label: 'talent_acquisition.folder_name_v1',
		placeholder: 'others.enter_v2',
		validation: { required: true },
	});
	createNewFolderModalReference: NgbModalRef | null = null;
	folderItems: Folder[] = [];
	canCreate = false;

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private modalService: NgbModal,
		private foldersService: FoldersService,
	) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.folderList) {
			this.setPagination(this.folderList.page || 0, this.folderList.totalDocs || 0, this.folderList.limit || 0);
			this.folderItems = [...this.folderList.docs];
		}
	}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.foldersService.canCreateFolder();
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

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(): void {
		const currentPage = this.pagination.page + 1 || 0;
		const totalPages = this.pagination.pageSize
			? Math.ceil((this.pagination.collectionSize || 0) / this.pagination.pageSize)
			: currentPage;
		if (totalPages && currentPage > totalPages) {
			return;
		}
		this.setPagination(currentPage, this.pagination.collectionSize, this.pagination.pageSize);
		this.pageChanged.emit(currentPage);
	}

	closeCreateNewFolderPopup(): void {
		this.form.controls.folderName.setValue('');
		this.form.controls.folderName.markAsPristine();
		this.form.controls.folderName.markAsUntouched();
		this.createNewFolderModalReference?.dismiss();
	}

	folderCLicked(folder: Folder, index: number): void {
		this.selectedFolderId = folder._id;
		this.showNoSelectedFolderMsg = false;
		this.selectedFolderIndex = index;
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
