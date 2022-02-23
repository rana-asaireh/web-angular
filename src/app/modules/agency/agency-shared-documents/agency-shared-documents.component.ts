import { Component, Input, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { AgencyDocument } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { FilesService } from '@shared/services/files.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFileUsingBlob } from '@shared/utilities/download-file';
import { AgencyService } from '../services/agency.service';
import { AgencyDocumentModalComponent } from './agency-document-modal/agency-document-modal.component';

@Component({
	selector: 'hyr-agency-shared-documents',
	templateUrl: './agency-shared-documents.component.html',
	styleUrls: ['./agency-shared-documents.component.scss'],
})
export class AgencySharedDocumentsComponent implements OnInit {
	@Input() agencyId = '';
	documents: AgencyDocument[] = [];
	canCreate = false;
	canUpdate = false;
	canDelete = false;

	constructor(
		private agencyService: AgencyService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private filesService: FilesService,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.loadDocuments();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DOCUMENTS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DOCUMENTS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DOCUMENTS_DELETE);
	}

	loadDocuments(): void {
		this.agencyService.getDocuments(this.agencyId).subscribe(data => {
			this.documents = data;
		});
	}

	showDocumentModal(document: AgencyDocument | any = null): void {
		const ref = this.modalService.open(AgencyDocumentModalComponent);
		ref.componentInstance.agencyId = this.agencyId;
		ref.componentInstance.document = document;
		ref.result
			.then(() => {
				this.loadDocuments();
			})
			.catch(() => {});
	}

	deleteDocument(document: AgencyDocument): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant(
			'agency.documents.are_you_sure_want_to_delete_this_document',
		);

		modal.result
			.then(result => {
				if (result) {
					this.agencyService.deleteDocument(this.agencyId, document._id || '').subscribe(() => {
						this.toastService.show(
							this.translateService.instant('agency.documents.document_deleted_successfully'),
							{
								classname: 'bg-success text-light',
								delay: TOAST_DEFAULT_DELAY,
							},
						);
						this.loadDocuments();
					});
				}
			})
			.catch(() => {});
	}

	downloadFile(document: AgencyDocument): void {
		this.filesService.getFile(document.file_key).subscribe(res => {
			downloadFileUsingBlob(document.file_key, res);
		});
	}
}
