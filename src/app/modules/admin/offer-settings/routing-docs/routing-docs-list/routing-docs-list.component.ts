import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FormGroup } from '@angular/forms';
import { RoutingDoc, RoutingDocs } from '@shared/models/routing-doc';
import { RoutingDocService } from '../service/routing-doc.service';
import { ToastService } from '@shared/services/toast/toast.service';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginateService } from '@shared/components/pagination/paginate.service';

@Component({
	selector: 'hyr-routing-docs-list',
	templateUrl: './routing-docs-list.component.html',
	styleUrls: ['./routing-docs-list.component.scss'],
})
export class RoutingDocsListComponent implements OnInit {
	routingDocsList: RoutingDocs | undefined = undefined;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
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
		private route: ActivatedRoute,
		public paginateService: PaginateService,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.query || '',
			};
			const newSelectedPageInUrl = +(params.get('page') || '1');
			this.paginateService.pagination.page = newSelectedPageInUrl;
			this.getAllList({
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.query || '',
				page: this.paginateService.pagination.page,
			});
		});
		this.initRoles();
	}

	initRoles(): void {
		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.ROUTING_DOC_DELETE);
	}

	getAllList(
		query: { name?: string; status?: string; page?: number } = {
			name: this.searchQuery.name,
			status: this.searchQuery.status,
			page: this.paginateService.pagination.page,
		},
	): any {
		this.routingDocService.getAll(query).subscribe(data => {
			this.routingDocsList = data;
			this.paginateService.setPagination(this.paginateService.pagination.page, data.totalDocs, data.limit);
		});
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/offer-settings/routing-docs/update/${id}`]);
	}

	submitSearch({ query, filter }: any): void {
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
	}

	changePage(event: any): void {
		this.paginateService.changePage(event);
		this.paginateService.updateURL();
	}

	onDelete(routingDoc: RoutingDoc): void {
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
							this.formGroup.controls.filter.setValue(FilterStatusOptions.ACTIVE);
							this.getAllList();
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}
}
