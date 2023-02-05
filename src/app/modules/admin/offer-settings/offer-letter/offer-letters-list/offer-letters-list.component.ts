import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

import { TranslateService } from '@ngx-translate/core';
import { ALERT_TYPES } from '@shared/components/alert/alert.component';

import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { OfferLetterService } from '../service/offer-letter.service';

import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { OfferLetters } from '@shared/models/offer-letter';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { FormGroup } from '@angular/forms';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { ToastService } from '@shared/services/toast/toast.service';
import { FilterStatusOptions } from '@shared/models/dropdown-values.model';
import { PaginationService } from '@shared/components/hyr-ui/components/pagination/pagination.service';

@Component({
	selector: 'hyr-offer-letters-list',
	templateUrl: './offer-letters-list.component.html',
	styleUrls: ['./offer-letters-list.component.scss'],
})
export class OfferLettersListComponent implements OnInit {
	offerLettersList: OfferLetters = {
		_id: '',
		name: '',
		docs: [{ _id: '', name: '', content: '', deleted: false }],
		totalDocs: 0,
		limit: 0,
	};
	loading = false;
	searchQuery: any = {
		name: '',
		status: FilterStatusOptions.ACTIVE,
	};
	alertType = ALERT_TYPES.SUCCESS;
	canCreate = false;
	canUpdate = false;
	canDelete = false;
	form: FormGroup = new FormGroup({});
	isLoading = false;

	constructor(
		private offerLetterService: OfferLetterService,
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private toastService: ToastService,
		private route: ActivatedRoute,
		public paginationService: PaginationService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			// read selected filter or search query from url if exist
			const queryParams = this.route.snapshot.queryParams;
			this.searchQuery = {
				status: queryParams?.filter || FilterStatusOptions.ACTIVE,
				name: queryParams?.term || '',
			};

			this.paginationService.pagination.page = +(params.get('page') || '1');
			// get offer list list
			this.getAllList();
		});

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_CREATE);
		this.canUpdate = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_DELETE);
	}

	getAllList(): void {
		this.isLoading = true;

		this.offerLetterService
			.getAll({
				page: this.paginationService.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name || '',
				limit: '12',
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
					this.offerLetterService.delete(form._id, deleted).subscribe(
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
		this.paginationService.updateURL();
	}

	reset($event: FormGroup): void {
		$event.reset();
		this.searchQuery.status = FilterStatusOptions.ACTIVE;
		this.router.navigate([], { queryParams: {} });
	}
}
