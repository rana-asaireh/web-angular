import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Folder } from '@shared/models/folder.model';
import { Pagination } from '@shared/models/pagination.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-folders',
	templateUrl: './folders.component.html',
	styleUrls: ['./folders.component.scss'],
})
export class FoldersComponent implements OnInit {
	selectedFolderId = '';
	form = new FormGroup({});
	folderList: any;
	editFolder = false;
	folderToEditId = '';
	createNewFolderModalReference: NgbModalRef | null = null;
	folderName: TextBox = new TextBox({
		key: 'folderName',
		label: 'talent_acquisition.folder_name',
		placeholder: '',
		validation: { required: true },
	});
	@ViewChild('createNewFolderModal') createNewFolderModal: any;
	pagination: Pagination = getPaginationInitials();
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page && pageNum > 1) {
				this.pagination.page = pageNum;
			}
			this.getFolders();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_DELETE);
	}

	getFolders(): void {
		this.talentAcquisitionService.getFolders(this.pagination).subscribe(data => {
			this.folderList = data;
			this.setPagination(this.pagination.page, data.totalDocs, data.limit);
		});
	}

	deleteFolder(folder: Folder): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: 'modal-basic-title',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(
			'talent_acquisition.delete_folder_confirmation_title',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			'talent_acquisition.delete_folder_confirmation_body',
		);
		modalReference.result
			.then(() => {
				this.talentAcquisitionService.deleteFolder(folder._id).subscribe(() => {
					this.toastService.show(
						this.translateService.instant('talent_acquisition.folder_deleted_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					this.getFolders(); // reload folders after deletion
				});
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

	openCreateNewFolder(): void {
		this.createNewFolderModalReference = this.modalService.open(this.createNewFolderModal);
	}

	onSubmitNewFolder(): void {
		if (this.editFolder) {
			this.updateFolder({ folderId: this.folderToEditId, name: this.form.get('folderName')?.value });
			this.folderToEditId = '';
			this.editFolder = false;
		} else {
			this.createFolder({ name: this.form.get('folderName')?.value });
		}
		this.closeCreateNewFolderPopup();
	}

	createFolder(folder: { name: string }): void {
		this.talentAcquisitionService.createFolder(folder).subscribe(() => {
			this.getFolders();
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_added_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	updateFolder(folder: { folderId: string; name: string }): void {
		this.talentAcquisitionService.updateFolder(folder.folderId, folder.name).subscribe(() => {
			this.toastService.show(this.translateService.instant('talent_acquisition.folder_updated_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.getFolders();
		});
	}

	closeCreateNewFolderPopup(): void {
		this.form.controls.folderName.setValue('');
		this.form.controls.folderName.markAsPristine();
		this.form.controls.folderName.markAsUntouched();
		this.createNewFolderModalReference?.dismiss();
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getFolders();
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}
}
