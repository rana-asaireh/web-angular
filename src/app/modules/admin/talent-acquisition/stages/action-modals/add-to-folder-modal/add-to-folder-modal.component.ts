import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { Folder } from '@shared/models/folder.model';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { Pagination } from '@shared/models/pagination.model';
import { getPaginationInitials } from '@shared/constants';

@Component({
	selector: 'hyr-add-to-folder-modal',
	templateUrl: './add-to-folder-modal.component.html',
	styleUrls: ['./add-to-folder-modal.component.scss'],
})
export class AddToFolderModalComponent implements OnInit, OnChanges {
	constructor(private inputsGeneratorService: InputsGeneratorService) {}

	@Input() applicantId = '';
	@Input() folderList: any = {};
	@Output() addToFolder = new EventEmitter<any>();
	@Output() closeModal = new EventEmitter<any>();
	@Output() createFolder = new EventEmitter<any>();
	@Output() pageChanged = new EventEmitter<any>();

	pagination: Pagination = getPaginationInitials();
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

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.folderList) {
			this.setPagination(this.folderList.page, this.folderList.totalDocs, this.folderList.limit);
		}
	}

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
}
