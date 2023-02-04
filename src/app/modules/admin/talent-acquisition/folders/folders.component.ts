import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Folder } from '@shared/models/folder.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { FolderModalComponent } from '../candidate-search/folder-modal/folder-modal.component';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';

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
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	searchQuery = { status: FilterStatusOptions.ACTIVE, term: '' };

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
	) {}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams.filter || FilterStatusOptions.ACTIVE,
				term: queryParams?.query || '',
			};
			this.paginationService.pagination.page = +(params.get('page') || '1');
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
		this.talentAcquisitionService
			.getFolders(
				{ page: this.paginationService.pagination.page, limit: this.paginationService.pagination.pageSize },
				this.searchQuery,
			)
			.subscribe(data => {
				this.folderList = data;
				this.paginationService.setPagination(
					this.paginationService.pagination.page,
					data.totalDocs,
					data.limit,
				);
			});
	}

	deleteFolder(folder: Folder): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: folder.deleted ? 'restore-folder' : 'delete-folder',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(
			folder.deleted
				? 'talent_acquisition.restore_folder_confirmation_title'
				: 'talent_acquisition.delete_folder_confirmation_title',
		);
		modalReference.componentInstance.body = this.translateService.instant(
			folder.deleted
				? 'talent_acquisition.restore_folder_confirmation_body'
				: 'talent_acquisition.delete_folder_confirmation_body',
		);
		modalReference.result
			.then(() => {
				this.talentAcquisitionService.deleteFolder(folder._id, folder.deleted).subscribe(() => {
					this.toastService.show(
						this.translateService.instant(
							folder.deleted
								? 'talent_acquisition.folder_restored_successfully'
								: 'talent_acquisition.folder_deleted_successfully',
						),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
					// load data from the previous page if the deleted element was the last one in the current page
					if (
						this.paginationService.pagination.page > 1 &&
						this.paginationService.pagination.collectionSize ===
							this.paginationService.pagination.pageSize * this.paginationService.pagination.page -
								(this.paginationService.pagination.pageSize - 1)
					) {
						this.paginationService.pagination.page = this.paginationService.pagination.page - 1;
					}
					this.getFolders();
				});
			})
			.catch(() => {});
	}

	createUpdateFolder(folder?: Folder) {
		const modalReference = this.modalService.open(FolderModalComponent);
		if (!folder) {
			modalReference.result.then(
				result => {
					this.talentAcquisitionService.createFolder(result).subscribe(() => {
						this.getFolders();
						this.toastService.show(
							this.translateService.instant('talent_acquisition.folder_added_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
					});
				},
				() => {},
			);
		} else {
			modalReference.componentInstance.folder = folder;
			modalReference.result.then(
				result => {
					this.talentAcquisitionService.updateFolder(result._id, result.name).subscribe(() => {
						this.toastService.show(
							this.translateService.instant('talent_acquisition.folder_updated_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.getFolders();
					});
				},
				() => {},
			);
		}
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.paginationService.updateURL();
	}
}
