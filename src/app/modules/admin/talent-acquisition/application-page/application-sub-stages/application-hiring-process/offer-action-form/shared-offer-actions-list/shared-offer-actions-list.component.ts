import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobOffers, SharedOffersModel, SharedOffersModels } from '@shared/models/shared-offers.model';
import { Pagination } from '@shared/models/pagination.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { getPaginationInitials, OFFER_STATUS } from '@shared/constants/general';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { yearMonthDay } from '@shared/utilities/dates';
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
	pagination: Pagination = getPaginationInitials();
	isSuperAdmin = false;
	formGroup = new FormGroup({});
	OfferStatus = OFFER_STATUS;
	param = { page: 1, status: 2 };
	dateFrom: DynamicInput = {
		key: 'date_from',
		type: INPUT_BUILDER_TYPES.DATE,
		label: 'date_from',
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	dateTo: DynamicInput = {
		key: 'date_to',
		type: INPUT_BUILDER_TYPES.DATE,
		label: 'date_to',
		placeholder: 'date_to',
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	jobTitle: DynamicInput | undefined;
	status: DynamicInput = {
		key: 'status',
		type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
		label: 'status',
		options: Object.entries(this.OfferStatus)
			.filter((_, val) => {
				return val !== this.OfferStatus.WAITING;
			})
			.map(([key, val]) => {
				return {
					_id: `${val}`,
					option: key.toLowerCase(),
				};
			}),
		config: {
			translationsPrefix: 'talent_acquisition',
		},
	};
	constructor(
		private applicationDetailService: ApplicationDetailService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private jobListService: JobPostListService,
	) {}

	ngOnInit(): void {
		this.getWebsiteSettings();
		this.getSharedOffersList(this.param);
		this.jobTitleList();
		this.currentUserId = this.userService.getUserData().user._id;
		this.isSuperAdmin = this.userService.isSuperAdmin();
		this.status.answer = [this.OfferStatus.PENDING + ''];
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
		});
	}

	getSharedOffersList(param: object): void {
		this.applicationDetailService.sharedOffersList(param).subscribe((data: SharedOffersModels) => {
			this.setPagination(data.page, data.totalDocs, data.limit);
			this.sharedOffersList = data;
			this.canAcceptRejectOffer = this.canAcceptOrRejectOffer(this.sharedOffersList);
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

	setPagination(page: number = 1, collectionSize: number = 0, pageSize: number = 0): void {
		if (this.pagination) {
			this.pagination.page = page;
			this.pagination.collectionSize = collectionSize;
			this.pagination.pageSize = pageSize;
		}
	}

	changePage(event: any): void {
		this.setPagination(event, this.pagination.collectionSize, this.pagination.pageSize);
		this.param = { ...this.param, page: this.pagination.page };
		this.getSharedOffersList(this.param);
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
		this.getSharedOffersList(this.param);
	}

	jobTitleList(event?: { data: { term: string; items: [string] } }): void {
		this.jobListService
			.getJobTitles({ term: event?.data?.term || '' })
			.subscribe((data: { docs: { title: string }[] }) => {
				if (data.docs.length) {
					this.jobTitle = {
						key: 'job_title',
						type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
						label: 'talent_acquisition.job_title',
						options: data.docs.map((option: { title: string }) => {
							return {
								_id: option.title,
								option: option.title,
							};
						}),
					};
				}
			});
	}

	reset(): void {
		this.formGroup.reset();
		this.formGroup.patchValue({ status: 'Pending' });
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
			if (offers) {
				$event.offer.data = offers.data;
			}
		});
	}
}
