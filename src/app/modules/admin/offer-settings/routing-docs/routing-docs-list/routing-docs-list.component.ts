import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, getPaginationInitials } from '@shared/constants';
import { Pagination } from '@shared/models/pagination.model';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { HttpErrorResponse } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { RoutingDocs } from '@shared/models/routing-doc';
import { RoutingDocService } from '../service/routing-doc.service';

@Component({
	selector: 'hyr-routing-docs-list',
	templateUrl: './routing-docs-list.component.html',
	styleUrls: ['./routing-docs-list.component.scss'],
})
export class RoutingDocsListComponent implements OnInit {
	routingDocsList: RoutingDocs = {
		_id: '',
		name: '',
		docs: [{ _id: '', name: '', content: '', deleted: false }],
		totalDocs: 0,
		limit: 0,
	};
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
	) {}

	ngOnInit(): void {
		this.getAllList();
		this.initRoles();
	}

	initRoles(): void {
		// TODO:: update to routing permessions
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_DELETE);
	}

	getAllList(): any {
		this.routingDocService.getAll().subscribe(data => {
			this.routingDocsList = data;
			this.setPagination(1, data.totalDocs, data.limit);
		});
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/offer-settings/routing-docs/update/${id}`]);
	}

	submitSearch({ query, filter }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.routingDocService.getAll({ name: query, status: filter }).subscribe(res => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.routingDocsList = res;
			this.loading = false;
		});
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

		this.routingDocService
			.getAll({ page: event, name: this.searchQuery.name, status: this.searchQuery.status })
			.subscribe(
				data => {
					this.routingDocsList = data;
				},
				() => {},
			);
	}

	onDelete(form: any): void {
		const deleted = form.deleted;
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		if (deleted) {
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
					this.routingDocService.delete(form._id, deleted).subscribe(
						() => {
							// TODO:: update this
							if (deleted) {
								// this.alertMessage = this.translateService.instant(
								// 	'settings.offer_settings.restore_form_success',
								// 	{ form: name },
								// );
							} else {
								// this.alertMessage = this.translateService.instant(
								// 	'settings.offer_settings.delete_form_success',
								// 	{ form: name },
								// );
							}
						},
						(error: HttpErrorResponse) => {
							this.loading = false;
							// TODO:: remove this
							console.log(error);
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
