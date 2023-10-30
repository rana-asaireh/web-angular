import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobOffers, SharedFilter, SharedOffersModel, SharedOffersModels } from '@shared/models/shared-offers.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { SHARED_ITEM_STATUS } from '@shared/constants/general';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { PaginationService } from '@shared/components/pagination/pagination.service';
import { scrollTo } from '@shared/utilities/scroll-to';
import { isNotNullable, objectWithoutNullableDataV2 } from '@shared/utilities/object';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';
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
	OfferStatus = SHARED_ITEM_STATUS;
	param: SharedFilter = { page: 1, status: SHARED_ITEM_STATUS.PENDING };
	constructor(
		private applicationDetailService: ApplicationDetailService,
		private talentAcquisitionService: TalentAcquisitionService,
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
			this.param = { page: 1, status: SHARED_ITEM_STATUS.PENDING };
			this.paginationService.pagination.page = +(params.get('page') || '1');
			this.param.page = this.paginationService.pagination.page;
			const status = params.get('status') || SHARED_ITEM_STATUS.PENDING + '';
			if (status) {
				this.param.status = parseInt(status, 10);
			}
			this.param = {
				...this.param,
				...{
					...(isNotNullable(params.get('job_title')) && { job_title: params.get('job_title') || undefined }),
					...(isNotNullable(params.get('date_from')) && { date_from: params.get('date_from') || undefined }),
					...(isNotNullable(params.get('date_to')) && { date_to: params.get('date_to') || undefined }),
				},
			};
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
					offer.isLoading = false;
				}
			});
			if (offers) {
				$event.offer.data = offers?.data;
				$event.offer.isLoading = false;
			}
		});
	}

	exportExcel(): void {
		this.talentAcquisitionService
			.exportExcelSharedOffer(
				objectWithoutNullableDataV2({
					...this.param,
					status: String(this.param?.status),
					page: undefined,
				}),
			)
			.subscribe((file: { file_key: string }) => {
				downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(file.file_key)));
			});
	}
}
