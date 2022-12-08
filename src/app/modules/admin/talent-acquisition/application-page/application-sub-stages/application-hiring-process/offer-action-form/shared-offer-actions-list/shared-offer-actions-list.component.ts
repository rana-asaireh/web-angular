import { Component, OnInit, ViewChild } from '@angular/core';
import { ApplicationDetailService } from '../../../../application-detail.service';
import { TranslateService } from '@ngx-translate/core';
import { ToastService } from '@shared/services/toast/toast.service';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { JobOffers, SharedOffersModel, SharedOffersModels } from '@shared/models/shared-offers.model';
import { Pagination } from '@shared/models/pagination.model';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { apiPaths } from '@shared/api-paths';
import { downloadFile } from '@shared/utilities/download-file';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { getPaginationInitials, OFFER_STATUS, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { INPUT_BUILDER_TYPES } from '@shared/constants/inputs';
import { FormGroup } from '@angular/forms';
import { JobPostListService } from 'src/app/modules/admin/man-power-plan/job-posts-list/job-post-list.service';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { yearMonthDay } from '@shared/utilities/dates';
import { TalentAcquisitionService } from 'src/app/modules/admin/talent-acquisition/services/talent-acquisition.service';
import { InterviewGETModel } from '@shared/models/interview.model';
import { ProcessFiltersService } from '@shared/services/filters/process-filters.service';
import { InterviewService } from 'src/app/modules/admin/talent-acquisition/services/interview.service';
import { combineLatest } from 'rxjs';
import { ApplicantDocument } from '@shared/models/applicant';
import { ADMIN_ROLES } from '@shared/constants/roles';
import { FiltersV2Service } from '@v2/search/services/filters-v2.service';
import { Location } from '@angular/common';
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
	modalConfigInput = {
		labels: {
			modalTitle: '',
			textAreaLabel: '',
			confirmButtonLabel: '',
			cancelButtonLabel: 'talent_acquisition.cancel',
		},
		validation: {
			required: true,
			min: 10,
			max: 255,
		},
	};
	offerIdToBeAcceptedOrRejected = '';
	pagination: Pagination = getPaginationInitials();
	isSuperAdmin = false;
	isApproveReasonRequired = false;
	formGroup = new FormGroup({});
	OfferStatus = OFFER_STATUS;
	param = {
		page: 1,
		status: 2,
		job_title: '',
		date_from: yearMonthDay('2022-01-01'),
		date_to: yearMonthDay('2022-12-01'),
	};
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
	canViewEvaluationForms = false;
	canViewApplicationDocuments = false;
	queryParam: any;

	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		public modalService: NgbModal,
		public translateService: TranslateService,
		private userService: CurrentUserService,
		private websiteSettingsService: WebsiteSettingsService,
		private jobListService: JobPostListService,
		private router: Router,
		private talentAcquistionService: TalentAcquisitionService,
		private processFilterService: ProcessFiltersService,
		private interviewService: InterviewService,
		private activatedRoute: ActivatedRoute,
		public filtersV2Service: FiltersV2Service,
		private location: Location,
	) {}

	ngOnInit(): void {
		this.jobTitleList();
		this.queryParam = this.activatedRoute.snapshot.queryParams;
		if (this.queryParam?.status) {
			this.status.answer = [this.queryParam?.status || this.OfferStatus.PENDING + ''];
			this.param = { ...this.param, status: this.queryParam?.status };
		}
		if (this.jobTitle) {
			this.jobTitle.answer = [this.queryParam?.job_title];
			this.param = { ...this.param, job_title: this.queryParam?.job_title };
		}
		if (this.queryParam?.date_from) {
			this.dateFrom.answer = [this.queryParam?.date_from];
			this.param = { ...this.param, date_from: yearMonthDay(this.queryParam?.date_from) };
		}
		if (this.queryParam?.date_to) {
			this.dateTo.answer = [this.queryParam?.date_to];
			this.param = { ...this.param, date_to: yearMonthDay(this.queryParam?.date_to) };
		}

		this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
			const pageNum = Number(params?.get('page'));
			if (this.filtersV2Service.submitClicked) {
				this.filtersV2Service.pagination.page = 1;
				this.filtersV2Service.changePageInUrl(pageNum, 1);
				this.filtersV2Service.submitClicked = false;
			} else if (pageNum !== this.pagination.page) {
				this.pagination.page = pageNum;
			}
			this.param.page = pageNum || 1;
			this.getSharedOffersList(this.param);
		});
		this.getWebsiteSettings();
		this.currentUserId = this.userService.getUserData().user._id;
		this.isSuperAdmin = this.userService.isSuperAdmin();
		this.loadPermissions();
	}

	checkIfReasonRequired(): void {
		if (this.websiteSettings) {
			this.isApproveReasonRequired = this.websiteSettings.acceptance_reason_required;
		}
	}

	getWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(data => {
			this.websiteSettings = data;
			this.checkIfReasonRequired();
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

	loadPermissions(): void {
		this.canViewEvaluationForms = this.userService.hasPermission(ADMIN_ROLES.JOB_OFFER_VIEW_EVALUATION_FORMS);
		this.canViewApplicationDocuments = this.userService.hasPermission(
			ADMIN_ROLES.JOB_OFFER_VIEW_UPLOADED_DOCUMENTS,
		);
	}

	previewOffer(fileName: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName)), fileName);
	}

	acceptOffer(
		offerId: string,
		approveData: { pad_signature?: string; signature_image: string; reason?: string },
	): void {
		if (!this.isApproveReasonRequired && !approveData.reason) {
			// if the reason is not required & empty, we should not send the reason to the server so the server does not apply validation to it
			delete approveData.reason;
		}
		this.applicationDetailService.offerActionForApprovers({ status: 1, offerId, ...approveData }).subscribe(() => {
			this.getSharedOffersList(this.param);
			this.toastService.show(this.translateService.instant('talent_acquisition.offer_approved_successfully'), {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
		});
	}

	openRejectModal(offerId: string): void {
		this.modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reject_reason';
		this.modalConfigInput.labels.confirmButtonLabel = 'talent_acquisition.reject';
		this.modalConfigInput.validation.required = true;
		this.offerIdToBeAcceptedOrRejected = offerId;
		const modalReference = this.modalService.open(this.reasonModal);
		modalReference.result.then(
			() => {},
			() => {},
		);
	}

	openAcceptOfferModal(offerId: string): void {
		this.applicationDetailService
			.requiredApproveOfferFields({ offerId, query: 'signature=true' })
			.subscribe(data => {
				const modal = this.modalService.open(AcceptOfferModalComponent, { centered: true });
				modal.componentInstance.isSignatureRequired = data.signature;
				modal.componentInstance.isApproveReasonRequired = this.isApproveReasonRequired;
				modal.result.then(
					result => {
						if (result) {
							this.acceptOffer(offerId, result);
						}
					},
					() => {},
				);
			});
	}

	modalConfirmed(event: any): void {
		this.closeModal();
		this.rejectOffer(this.offerIdToBeAcceptedOrRejected, event);
	}

	rejectOffer(offerId: string, reason: string): void {
		this.applicationDetailService
			.offerActionForApprovers({
				status: 0,
				reason,
				offerId,
			})
			.subscribe(() => {
				this.getSharedOffersList(this.param);
				this.toastService.show(
					this.translateService.instant('talent_acquisition.offer_rejected_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				this.getSharedOffersList(this.param);
			});
	}

	closeModal(): void {
		this.modalService.dismissAll();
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
		this.location.go(this.router.url);
		/* This if statement is used to make sure that status is deleted from
			the query parameters since it has a validation on the backend side to have values
			from 0 to 4 and clearing the value without removing it from the parameters
			will send undefined to the backend side which will cause validation error
		*/
		if (!event?.event?.id && !event.event.date) {
			delete this.param[event.input.key];
		} else {
			this.filtersV2Service.addSearchBarValuesToUrl([
				{ key: event.input.key, value: event?.event?.id || yearMonthDay(event?.event?.date) },
			]);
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

	viewProfile(userId: string): void {
		this.router.navigateByUrl(`/admin/talent-acquisition/candidate-search/profile/${userId}`);
	}

	viewJobDetails(jobId: string): void {
		this.router.navigateByUrl(`/jobs/details/${jobId}`);
	}

	downloadCv(fileName: string): void {
		downloadFile(apiPaths.files.getFile.replace('{file_key}', encodeURIComponent(fileName)), fileName);
	}

	findMoveToOfferStageTime(sharedOffer: SharedOffersModel): Date | undefined {
		const offerStage = sharedOffer.job_application.stages?.find(stage => {
			return stage.stage === sharedOffer.stage;
		});
		return offerStage?.at;
	}

	reset(): void {
		this.formGroup.reset();
		this.formGroup.patchValue({ status: 'Pending' });
		this.param = {
			page: 1,
			status: 2,
			job_title: '',
			date_from: yearMonthDay('2022-01-01'),
			date_to: yearMonthDay('2022-12-01'),
		};
		this.filtersV2Service.addSearchBarValuesToUrl([
			{ key: 'status', value: this.status?.answer?.[0] },
			{ key: 'job_title', value: this.jobTitle?.answer?.[0] },
			{ key: 'date_form', value: this.dateFrom?.answer?.[0] },
			{ key: 'date_to', value: this.dateTo?.answer?.[0] },
		]);
		this.getSharedOffersList(this.param);
	}

	viewEvaluationForms(jobApplication: string): void {
		combineLatest([
			this.talentAcquistionService.getInterviews({ view_all: true }, jobApplication),
			this.talentAcquistionService.getApplicationById(jobApplication),
		]).subscribe(([interviewsData, application]) => {
			const interviews = this.processFilterService.parseResponse({ data: interviewsData, page: 1 }).responseData
				.docs as InterviewGETModel[];
			this.interviewService.openEvaluationFormsModal(application, interviews);
		});
	}

	viewUploadedDocuments(jobApplication: string): void {
		this.talentAcquistionService
			.getApplicationDocuments(jobApplication)
			.subscribe((documents: ApplicantDocument[]) => {
				this.talentAcquistionService.openApplicantDocumentsService(documents);
			});
	}
}
