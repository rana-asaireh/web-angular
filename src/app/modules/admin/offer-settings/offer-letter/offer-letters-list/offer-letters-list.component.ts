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
import { Location } from '@angular/common';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';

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
		status: 'active',
	};
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	canCreate = false;
	canEdit = false;
	canDelete = false;
	form: FormGroup = new FormGroup({});

	constructor(
		private offerLetterService: OfferLetterService,
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
		private toastService: ToastService,
		private route: ActivatedRoute,
		private location: Location,
		public filtersV2Service: FiltersV2Service,
	) {}

	ngOnInit(): void {
		//read selected filter or search query from url if exist
		const queryParams = this.route.snapshot.queryParams;
		this.searchQuery.status = queryParams?.filter || 'Active';
		this.searchQuery.name = queryParams?.query || '';

		this.route.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.filtersV2Service.pagination.page && pageNum > 1) {
				this.filtersV2Service.pagination.page = pageNum;
			}
			// get offer list list
			this.getAllList();
		});

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_DELETE);
	}

	getAllList(): any {
		this.offerLetterService
			.getAll({
				page: this.filtersV2Service.pagination.page,
				status: this.searchQuery.status,
				name: this.searchQuery.name || '',
			})
			.subscribe(
				data => {
					this.offerLettersList = data;
					this.filtersV2Service.setPagination(
						this.filtersV2Service.pagination.page,
						data.totalDocs,
						data.limit,
					);
				},
				() => {
					this.alertMessage = this.translateService.instant('settings.offer_settings.loading_failed_message');
				},
			);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/offer-settings/offer-letter/update/${id}`]);
	}

	submitSearch({ query, filter }: any): void {
		this.loading = true;
		this.location.go(this.router.url);
		this.searchQuery.name = query;
		this.searchQuery.status = filter;
		this.changePage(1);
	}

	changePage(event: any): void {
		this.filtersV2Service.changePage(event);
		this.getAllList();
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
}
