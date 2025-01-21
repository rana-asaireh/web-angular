import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { OfferLetterService } from '../offer-letter/service/offer-letter.service';
import { OfferLetters, OfferLettersType } from '@shared/models/offer-letter';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FormGroup } from '@angular/forms';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { JOB_POST_GENERAL, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';
import { RoutingDocService } from '../routing-docs/service/routing-doc.service';
import { OFFER_LETTER_TYPES } from '@shared/constants/offer-letter';

@Component({
	selector: 'hyr-offer-letters-list',
	templateUrl: './offer-letters-list.component.html',
	styleUrls: ['./offer-letters-list.component.scss'],
})
export class OfferLettersListComponent implements OnInit {
	offerType!: OfferLettersType;
	offerLettersList!: OfferLetters;
	loading = false;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	form: FormGroup = new FormGroup({});
	isLoading = false;
	OFFER_LETTER_TYPES = OFFER_LETTER_TYPES;
	offerLetterTypeService = {
		[this.OFFER_LETTER_TYPES.OFFER_LETTER]: this.offerLetterService,
		[this.OFFER_LETTER_TYPES.ROUTING_DOCS]: this.routingDocService,
	};
	searchInputValue = '';
	offerLetterTypeRolePermissions = {
		[OFFER_LETTER_TYPES.ROUTING_DOCS]: {
			canCreate: ADMIN_ROLES.ROUTING_DOC_CREATE,
			canUpdate: ADMIN_ROLES.ROUTING_DOC_UPDATE,
			canDelete: ADMIN_ROLES.ROUTING_DOC_DELETE,
		},
		[OFFER_LETTER_TYPES.OFFER_LETTER]: {
			canCreate: ADMIN_ROLES.OFFER_LETTER_CREATE,
			canUpdate: ADMIN_ROLES.OFFER_LETTER_UPDATE,
			canDelete: ADMIN_ROLES.OFFER_LETTER_DELETE,
		},
	};

	constructor(
		private offerLetterService: OfferLetterService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
		private routingDocService: RoutingDocService,
	) {}

	ngOnInit(): void {
		this.offerType = this.route.snapshot.data.type;
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.term || '',
			};
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.searchInputValue = params.get(JOB_POST_GENERAL.TERM) || '';

			// get offer list list
			this.getAllList();
		});
		const { canCreate, canUpdate, canDelete } = this.offerLetterService.getOfferLetterRolePermissions({
			offerType: this.offerType,
			rolePermissions: this.offerLetterTypeRolePermissions,
		});
		this.canCreate = canCreate;
		this.canUpdate = canUpdate;
		this.canDelete = canDelete;
	}

	getAllList(): void {
		this.isLoading = true;
		this.offerLetterTypeService[this.offerType]
			.getAll({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name || '',
				limit: '12',
				sort: 'created_at:desc',
			})
			.subscribe(
				data => {
					this.offerLettersList = data;
					this.paginationService.setPagination(
						this.paginationService.pagination.page,
						data.totalDocs,
						data.limit,
					);
					this.isLoading = false;
				},
				() => {
					this.toastService.show(
						this.translateService.instant('settings.offer_settings.loading_failed_message'),
						{ classname: 'bg-danger text-light' },
					);
					this.isLoading = false;
				},
			);
	}

	onDeleteRestore(form: any): void {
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
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.restore');
		} else {
			modal.componentInstance.body = this.translateService.instant(
				'settings.survey.delete_form_modal_text_confirm',
				{
					form: name,
				},
			);
			modal.componentInstance.header = this.translateService.instant('settings.dropdown_values.delete');
		}

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.offerLetterTypeService[this.offerType].delete(form._id, deleted).subscribe(
						() => {
							this.toastService.show(
								this.translateService.instant(
									form.deleted ? 'settings.restore_value_success' : 'settings.delete_value_success',
									{ value: form.name },
								),
								{ classname: 'bg-success text-light', delay: TOAST_DEFAULT_DELAY },
							);
						},

						() => {
							this.loading = false;
						},
						() => {
							// set search bar filter to active
							this.getAllList();
							this.loading = false;
						},
					);
				}
			})
			.catch(() => {})
			.finally();
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
