import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { DynamicDocument, DynamicDocumentsList } from '@shared/models/dynamic-document.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { DynamicDocumentService } from '../dynamic-document.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

@Component({
	selector: 'hyr-dynamic-documents-list',
	templateUrl: './dynamic-documents-list.component.html',
	styleUrls: ['./dynamic-documents-list.component.scss'],
})
export class DynamicDocumentsListComponent implements OnInit {
	canCreate = false;
	canDelete = false;
	canEdit = false;
	dynamicDocumentsList!: DynamicDocumentsList;
	query = '';
	selectedFilter = FilterStatusOptions.ACTIVE;

	constructor(
		private router: Router,
		private translateService: TranslateService,
		private modalService: NgbModal,
		private dynamicDocumentService: DynamicDocumentService,
		private toastService: ToastService,
		private currentUserService: CurrentUserService,
		private activatedRoute: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.activatedRoute.snapshot.queryParams;
		this.selectedFilter = queryParams?.filter || 'Active';
		this.query = queryParams?.query || '';

		this.initRoles();
		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			this.getAllDocuments(this.filtersV2Service.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_CREATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_DELETE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_UPDATE);
	}

	getAllDocuments(page = 1): void {
		this.dynamicDocumentService
			.getAll({ page, name: this.query, status: this.selectedFilter })
			.subscribe((data: DynamicDocumentsList) => {
				this.dynamicDocumentsList = data;
				this.filtersV2Service.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditDocument(dynamicDocument: DynamicDocument): void {
		this.router.navigate(['/admin/dynamic-documents/update/' + dynamicDocument._id]);
	}

	onDeleteDocument(dynamicDocument: DynamicDocument): void {
		const modal = this.modalService.open(ModalComponent);
		if (dynamicDocument.deleted) {
			// restore
			modal.componentInstance.body = this.translateService.instant(
				'settings.dynamic_document.dynamic_document_restore_confirmation',
			);
		} else {
			// delete
			modal.componentInstance.body = this.translateService.instant(
				'settings.dynamic_document.dynamic_document_delete_confirmation',
			);
		}
		modal.result
			.then(
				() => {
					this.deleteDocument(dynamicDocument._id, dynamicDocument.deleted);
				},
				() => {},
			)
			.catch(() => {})
			.finally();
	}

	deleteDocument(id: string, restore = false): void {
		this.dynamicDocumentService.deleteDocument(id, restore).subscribe(() => {
			if (restore) {
				// restored
				this.toastService.show(
					this.translateService.instant('settings.dynamic_document.dynamic_document_restored_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant('settings.dynamic_document.dynamic_document_deleted_successfully'),
					{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
				);
			}
			this.getAllDocuments();
		});
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getAllDocuments(event);
	}

	searchSubmitted($event: any): void {
		this.location.go(this.router.url);
		this.query = $event.query;
		this.selectedFilter = $event.filter;
		this.changePage(1);
	}
}
