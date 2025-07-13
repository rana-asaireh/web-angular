import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { Folder, FoldersList } from '@shared/models/folder.model';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../services/talent-acquisition.service';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FolderModalComponent } from '../candidate-search/folder-modal/folder-modal.component';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { JOB_POST_GENERAL } from '@shared/constants/general';
import { FoldersService } from './folders.service';

@Component({
	selector: 'hyr-folders',
	templateUrl: './folders.component.html',
	styleUrls: ['./folders.component.scss'],
})
export class FoldersComponent implements OnInit {
	selectedFolderId = '';
	form = new FormGroup({});
	folderList?: FoldersList;
	editFolder = false;
	folderToEditId = '';
	createNewFolderModalReference: NgbModalRef | null = null;
	folderName: TextBox = new TextBox({
		key: 'folderName',
		label: 'talent_acquisition.folder_name_v1',
		placeholder: 'others.enter_v2',
		validation: { required: true },
	});
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.folder',
		isCloseButtonShown: false,
	};
	searchQuery = { status: FilterStatusOptions.ACTIVE, term: '' };
	searchInputValue = '';

	constructor(
		private talentAcquisitionService: TalentAcquisitionService,
		private modalService: NgbModal,
		private translateService: TranslateService,
		private toastService: ToastService,
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
		private route: ActivatedRoute,
		private router: Router,
		public paginationService: PaginationService,
		private foldersService: FoldersService,
	) {}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams.filter || FilterStatusOptions.ACTIVE,
				term: queryParams?.term || '',
			};
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';

			// Get page directly from URL parameters
			const page = +(params.get('page') || '1');
			this.getFolders(page);
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.foldersService.canCreateFolder();
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_DELETE);
	}

	getFolders(page: number): void {
		this.talentAcquisitionService
			.getFolders({ page, limit: this.paginationService.pagination.pageSize }, this.searchQuery)
			.subscribe(data => {
				this.folderList = data;
				// Update pagination service AFTER API response
				this.paginationService.setPagination(page, data.totalDocs, data.limit);
			});
	}

	deleteFolder(folder: Folder): void {
		const modalReference = this.modalService.open(ModalComponent, {
			ariaLabelledBy: folder.deleted ? 'restore-folder' : 'delete-folder',
			centered: true,
		});
		modalReference.componentInstance.header = this.translateService.instant(
			folder.deleted ? 'settings.dropdown_values.restore' : 'settings.dropdown_values.delete',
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
						},
					);
					this.getFolders(this.paginationService.pagination.page);
				});
			})
			.catch(() => {});
	}

	createUpdateFolder(folder?: Folder): void {
		const modalReference = this.modalService.open(FolderModalComponent);
		if (!folder) {
			modalReference.result.then(
				result => {
					this.talentAcquisitionService.createFolder(result).subscribe(() => {
						this.getFolders(this.paginationService.pagination.page);
						this.toastService.show(
							this.translateService.instant('talent_acquisition.folder_added_successfully'),
							{
								classname: 'bg-success text-light',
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
							},
						);
						this.getFolders(this.paginationService.pagination.page);
					});
				},
				() => {},
			);
		}
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}
}
