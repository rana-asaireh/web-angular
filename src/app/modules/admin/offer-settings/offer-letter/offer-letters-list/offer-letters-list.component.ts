import { Component, OnInit } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ADMIN_ROLES, PAGINATION_INITIALS } from 'src/app/shared/constants';
import { Pagination } from 'src/app/shared/models/pagination.model';

import { TranslateService } from '@ngx-translate/core';
import { ALERT_TYPES } from 'src/app/shared/components/alert/alert.component';

import { Router } from '@angular/router';
import { OfferLetterService } from '../service/offer-letter.service';

import { CurrentUserService } from '../../../../../shared/services/current-user/current-user.service';
import { OfferLetters } from '../../../../../shared/models/offer-letter';
import { ModalComponent } from '../../../../../shared/components/modal/modal.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
	selector: 'hyr-offer-letters-list',
	templateUrl: './offer-letters-list.component.html',
	styleUrls: ['./offer-letters-list.component.scss'],
})
export class OfferLettersListComponent implements OnInit {
	offerLettersList: OfferLetters = {
		_id: '',
		name: '',
		docs: [{ _id: '', name: '', content: '' }],
		totalDocs: 0,
		limit: 0,
	};
	loading = false;
	pagination: Pagination = PAGINATION_INITIALS;
	searchQuery: any = {
		name: '',
	};
	alertMessage = '';
	alertType = ALERT_TYPES.SUCCESS;
	canCreate = false;
	canEdit = false;
	canDelete = false;

	constructor(
		private offerLetterService: OfferLetterService,
		private currentUserService: CurrentUserService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private router: Router,
	) {}

	ngOnInit(): void {
		// get offer list list
		this.getAllList();

		this.canCreate = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_CREATE);
		this.canEdit = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_UPDATE);
		this.canDelete = this.currentUserService.hasPermission(ADMIN_ROLES.OFFER_LETTER_DELETE);
	}

	getAllList(): any {
		this.offerLetterService.getAll().subscribe(
			data => {
				this.offerLettersList = data;
				this.setPagination(1, data.totalDocs, data.limit);
			},
			() => {
				this.alertMessage = this.translateService.instant('settings.offer_settings.loading_failed_message');
			},
		);
	}

	onEdit(id: string): void {
		this.router.navigate([`admin/offer-settings/offer-letter/update/${id}`]);
	}

	submitSearch({ query }: any): void {
		this.loading = true;
		this.searchQuery.name = query;
		this.offerLetterService.getAll({ name: query }).subscribe(res => {
			this.setPagination(1, res.totalDocs, res.limit);
			this.offerLettersList = res;
			this.loading = false;
		});
	}

	setPagination(page: number, collectionSize: number, pageSize: number): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		} else {
			this.pagination = PAGINATION_INITIALS;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);

		this.offerLetterService.getAll({ page: event, name: this.searchQuery.name }).subscribe(
			data => {
				this.offerLettersList = data;
			},
			() => {},
		);
	}

	onDelete(form: any): void {
		this.deleteModal(form);
	}

	deleteModal(form: any): void {
		const name = form.name;
		const modal = this.modalService.open(ModalComponent, { centered: true });

		modal.componentInstance.body = this.translateService.instant('settings.offer_settings.delete_form_modal_text', {
			form: name,
		});

		modal.result
			.then(result => {
				if (result) {
					this.loading = true;
					this.offerLetterService.delete(form._id).subscribe(
						() => {
							this.alertMessage = this.translateService.instant(
								'settings.offer_settings.delete_form_success',
								{ form: name },
							);
						},
						(error: HttpErrorResponse) => {
							this.loading = false;
							this.alertType = ALERT_TYPES.ERROR;
							this.alertMessage = error.error?.errors[0]?.msg;
						},
						() => {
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
