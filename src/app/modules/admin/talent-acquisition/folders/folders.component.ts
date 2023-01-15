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
		label: 'talent_acquisition.folder_name',
		placeholder: '',
		validation: { required: true },
	});
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	modalSchema: ModalWrapper = {
		title: 'talent_acquisition.folder',
		isCloseButtonShown: false,
	};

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
	) {}

	ngOnInit(): void {
		this.form.addControl('folderName', this.inputsGeneratorService.generateFormControl(this.folderName));
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			const query = params.get('query') || '';
			this.getFolders(query);
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.FOLDERS_DELETE);
	}

	getFolders(name = ''): void {
		this.talentAcquisitionService.getFolders({ ...this.paginationService.pagination, name }).subscribe(data => {
			this.folderList = data;
			this.paginationService.setPagination(this.paginationService.pagination.page, data.totalDocs, data.limit);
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
						},
					);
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

	reset($event: FormGroup): void {
		$event.reset();
		this.router.navigate([], { queryParams: {} });
	}
}
