import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, getPaginationInitials, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FormGroup } from '@angular/forms';
import { RoutingDoc, RoutingDocs } from '@shared/models/routing-doc';
import { RoutingDocService } from '../service/routing-doc.service';
import { ToastService } from '@shared/services/toast/toast.service';

@Component({
	selector: 'hyr-routing-docs-list',
	templateUrl: './routing-docs-list.component.html',
	styleUrls: ['./routing-docs-list.component.scss'],
})
export class RoutingDocsListComponent implements OnInit {
	routingDocsList: RoutingDocs | undefined = undefined;
	loading = false;
	pagination: Pagination = getPaginationInitials();
	searchQuery: any = {
		name: '',
		status: 'active',
	};
	canCreate = false;
	canEdit = false;
	canDelete = false;
	formGroup: FormGroup = new FormGroup({});

	constructor(
		private routingDocService: RoutingDocService,
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {
		this.getAllList();
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_DELETE);
	}

	getAllList(
		query: { name?: string; status?: string; page?: number } = { name: '', status: 'active', page: 1 },
	): any {
		this.routingDocService.getAll(query).subscribe(data => {
			this.routingDocsList = data;
			this.setPagination(1, data.totalDocs, data.limit);
		});
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/offer-settings/routing-docs/update/${id}`]);
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.getAllList({ name: query, status: filter });
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.getAllList({ page: event, name: this.searchQuery.name, status: this.searchQuery.status });
	}

	onDelete(routingDoc: RoutingDoc): void {
		console.log(routingDoc);
		const name = routingDoc.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		if (routingDoc.deleted) {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.restore_form_modal_text',
				{
					form: name,
				},
			);
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.offer_settings.delete_form_modal_text',
				{
					form: name,
				},
			);
		}

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.routingDocService.delete(routingDoc._id, routingDoc.deleted).subscribe(
						() => {
							if (routingDoc.deleted) {
								this.toastService.show(
									this.translateService.instant(
										'settings.offer_settings.routing_doc_restored_successfully',
									),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
							} else {
								this.toastService.show(
									this.translateService.instant(
										'settings.offer_settings.routing_doc_deleted_successfully',
									),
									{
										classname: 'bg-success text-light',
										delay: TOAST_DEFAULT_DELAY,
									},
								);
							}
							this.getAllList({ name: this.searchQuery.name, status: this.searchQuery.status });
						},
						() => {
							// set search bar filter to active
							this.formGroup.controls.filter.setValue('active');
							this.getAllList();
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
