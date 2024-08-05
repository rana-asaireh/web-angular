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
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { FormGroup } from '@angular/forms';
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
		public paginationService: PaginationService,
		private filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		this.initRoles();
		this.activatedRoute.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.activatedRoute.snapshot.queryParams;
			this.selectedFilter = queryParams?.filter || FilterStatusOptions.ACTIVE;
			this.query = queryParams?.term || '';

			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.getAllDocuments(this.paginationService.pagination.page);
		});
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_CREATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_DELETE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.DYNAMIC_DOCUMENT_UPDATE);
	}

	getAllDocuments(page = 1): void {
		this.dynamicDocumentService
			.getAll({ page, name: this.query, status: this.selectedFilter, limit: 10 })
			.subscribe((data: DynamicDocumentsList) => {
				this.dynamicDocumentsList = data;
				this.paginationService.setPagination(data.page || 1, data.totalDocs, data.limit);
			});
	}

	onEditDocument(dynamicDocument: DynamicDocument): void {
		this.router.navigate(['/admin/dynamic-documents/update/' + dynamicDocument._id]);
	}

	onDeleteDocument(dynamicDocument: DynamicDocument): void {
		const modal = this.modalService.open(ModalComponent, { centered: true });
		if (dynamicDocument.deleted) {
			// restore
			modal.componentInstance.body = this.translateService.instant(
				'settings.dynamic_document.dynamic_document_restore_confirmation',
			);
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
		} else {
			// delete
			modal.componentInstance.body = this.translateService.instant(
				'settings.dynamic_document.dynamic_document_delete_confirmation',
			);
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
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
					{ classname: 'bg-success text-light' },
				);
			} else {
				// deleted
				this.toastService.show(
					this.translateService.instant('settings.dynamic_document.dynamic_document_deleted_successfully'),
					{ classname: 'bg-success text-light' },
				);
			}
			this.getAllDocuments();
		});
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	searchSubmitted($event: any): void {
		this.query = $event.query;
		this.selectedFilter = $event.filter;
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.filtersV2Service.resetFilters($event);
	}
}
