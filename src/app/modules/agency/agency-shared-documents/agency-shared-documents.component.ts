import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { apiPaths } from '@shared/api-paths';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { AgencyDocument, PaginatedAgencyDocument } from '@shared/models/agency.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { downloadFile } from '@shared/utilities/download-file';
import { AgencyService } from '../services/agency.service';
import { AgencyDocumentModalComponent } from './agency-document-modal/agency-document-modal.component';
import { ADMIN_ROLES } from '@shared/constants/roles';

import { ActivatedRoute } from '@angular/router';
import { FormGroup } from '@angular/forms';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-agency-shared-documents',
	templateUrl: './agency-shared-documents.component.html',
	styleUrls: ['./agency-shared-documents.component.scss'],
})
export class AgencySharedDocumentsComponent implements OnInit {
	agencyId = '';
	documents?: PaginatedAgencyDocument;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	params = {};
	constructor(
		private agencyService: AgencyService,
		private modalService: NgbModal,
		private currentUserService: CurrentUserService,
		private translateService: TranslateService,
		private toastService: ToastService,
		private activatedRoute: ActivatedRoute,
		public paginationService: PaginationService,
		private filterV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.agencyId = this.activatedRoute.parent?.snapshot.params?.id;
		this.activatedRoute.queryParamMap.subscribe(params => {
			this.params = this.activatedRoute.snapshot.queryParams;
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.loadDocuments();
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DOCUMENTS_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DOCUMENTS_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.AGENCY_DOCUMENTS_DELETE);
	}

	loadDocuments(): void {
		this.agencyService
			.getDocuments({ id: this.agencyId, params: { ...this.params, limit: 16 } })
			.subscribe(data => {
				this.documents = data;
				this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
			});
	}

	showDocumentModal(document: AgencyDocument | any = null): void {
		const ref = this.modalService.open(AgencyDocumentModalComponent, { centered: true });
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
							},
						);
						this.loadDocuments();
					});
				}
			})
			.catch(() => {});
	}

	downloadFile(document: AgencyDocument): void {
		downloadFile(
			apiPaths.files.getFile.replace(
				'{file_key}',
				encodeURIComponent(document.file_key) + `&file_name=${document.file_name}`,
			),
		);
	}

	changePage(page: number): void {
		this.paginationService.changePage(page);
	}

	resetSearch($event: FormGroup): void {
		$event.reset();
		this.filterV2Service.resetFilters($event);
	}
}
