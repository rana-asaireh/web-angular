import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobOffers, SharedOffersModel, SharedOffersModels } from '@shared/models/shared-offers.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { OFFER_STATUS } from '@shared/constants/general';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { yearMonthDay } from '@shared/utilities/dates';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { scrollTo } from '@shared/utilities/scroll-to';
@Component({
	selector: 'hyr-shared-offer-actions-list',
	templateUrl: './shared-offer-actions-list.component.html',
	styleUrls: ['./shared-offer-actions-list.component.scss'],
})
export class SharedOfferActionsListComponent implements OnInit {
	@ViewChild('reasonModal') reasonModal: any;
	websiteSettings: WebsiteSettings | undefined;
	sharedOffersList!: SharedOffersModels;
	currentUserId = '';
	acceptOfferModalReference: NgbModalRef | null = null;
	canAcceptRejectOffer: boolean[][] = [];
	offerIdToBeAcceptedOrRejected = '';
	isSuperAdmin = false;
	formGroup = new FormGroup({});
	OfferStatus = OFFER_STATUS;
	param = { page: 1, status: 2 };
	constructor(
		private applicationDetailService: ApplicationDetailService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		public paginationService: PaginationService,
		private route: ActivatedRoute,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.route.queryParamMap.subscribe((params: ParamMap) => {
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.param.page = this.paginationService.pagination.page;
			this.getSharedOffersList(this.param);
		});
		this.currentUserId = this.userService.getUserData().user._id;
		this.isSuperAdmin = this.userService.isSuperAdmin();
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	getSharedOffersList(param: object): void {
		this.applicationDetailService.sharedOffersList(param).subscribe((data: SharedOffersModels) => {
			this.paginationService.setPagination(data.page, data.totalDocs, data.limit);
			this.sharedOffersList = data;
			this.canAcceptRejectOffer = this.canAcceptOrRejectOffer(this.sharedOffersList);
			scrollTo();
		});
	}

	canAcceptOrRejectOffer(sharedOffersList: SharedOffersModels): boolean[][] {
		const canAcceptOrRejectOffer2D: boolean[][] = [];
		sharedOffersList?.docs.forEach((jobOffers: JobOffers) => {
			const canAcceptRejectOffer: boolean[] = [];
			jobOffers.data.forEach((offer: SharedOffersModel) => {
				offer?.current_approver && offer?.current_approver?.includes(this.currentUserId)
					? canAcceptRejectOffer.push(true)
					: canAcceptRejectOffer.push(false);
			});
			canAcceptOrRejectOffer2D.push(canAcceptRejectOffer);
		});
		return canAcceptOrRejectOffer2D;
	}

	changePage(event: any): void {
		this.paginationService.changePage(event);
		this.param = { ...this.param, page: this.paginationService.pagination.page };
		this.paginationService.updateURL();
	}

	changeQuery(event: any): void {
		/* This if statement is used to make sure that status is deleted from
			the query parameters since it has a validation on the backend side to have values
			from 0 to 4 and clearing the value without removing it from the parameters
			will send undefined to the backend side which will cause validation error
		*/
		if (!event?.event?.id && !event.event.date) {
			delete this.param[event.input.key];
		} else {
			this.param = { ...this.param, [event.input.key]: event?.event?.id || yearMonthDay(event?.event?.date) };
		}
		this.paginationService.resetPage();
		this.param.page = 1;
		this.getSharedOffersList(this.param);
	}

	reset(): void {
		this.param = { page: 1, status: 2 };
		this.getSharedOffersList(this.param);
	}

	viewMoreClicked($event: { offer: JobOffers; page: number }): void {
		const params = {
			...this.param,
			page: 1,
			offers_page: $event.page,
			job_title: $event.offer._id,
		};
		this.applicationDetailService.sharedOffersList(params).subscribe((data: SharedOffersModels) => {
			const offers = data.docs.find(doc => doc._id === $event.offer._id);
			if (offers) {
				$event.offer.data.push(...offers.data);
			}
		});
	}

	offerUpdated($event: { offer: JobOffers; limit: number }): void {
		const params = {
			...this.param,
			page: 1,
			offers_page: 1,
			job_title: $event.offer._id,
			offers_limit: $event.limit,
		};
		this.applicationDetailService.sharedOffersList(params).subscribe((data: SharedOffersModels) => {
			const offers = data.docs.find(doc => doc._id === $event.offer._id);
			const offerId = $event.offer?._id;
			this.sharedOffersList?.docs.forEach(offer => {
				if (offer._id === offerId) {
					offer.count = offers?.count || 0;
					offer.data = offers?.data || [];
				}
			});
			if (offers) {
				$event.offer.data = offers?.data;
			}
		});
	}
}
