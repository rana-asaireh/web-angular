import { Component, Input, OnChanges, OnInit, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { ApplicationDetailService } from '../../../application-detail.service';
import { ADMIN_ROLES, TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import { ApproversData, HiringOfferModel } from '@shared/models/hiring-offer.model';
import { JobPostGETModel } from '@shared/models/job-post.model';
import { Applicant } from '@shared/models/applicant';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import { TalentAcquisitionService } from '../../../../services/talent-acquisition.service';

@Component({
	selector: 'hyr-offer-action-form',
	templateUrl: './offer-action-form.component.html',
	styleUrls: ['./offer-action-form.component.scss'],
})
export class OfferActionFormComponent implements OnInit, OnChanges {
	constructor(
		private applicationDetailService: ApplicationDetailService,
		private toastService: ToastService,
		private translationService: TranslateService,
		private currentUserService: CurrentUserService,
		private talentAcquisitionService: TalentAcquisitionService,
	) {}
	@Input() applicationId = '';
	@Input() application!: Applicant;
	@Input() jobPost!: JobPostGETModel;
	@Input() activeOffer: any;
	isGenerateNewOfferShown = false;
	isOffersListShown = false;
	isGenerateNewOfferDisabled = false;
	isOfferApprovedByApprovers = false;
	isOfferApprovedByJobseeker = false;
	@Output() offerApproved = new EventEmitter<boolean>();
	ngOnInit(): void {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes.application?.currentValue) {
			this.getApplicationOffers();
		}
	}

	offerSubmitted($event: any): void {
		if (this.applicationId) {
			this.isGenerateNewOfferDisabled = true;
			if (!$event.salary_scale_units.length) {
				$event.salary_scale_units.push(null);
			}
			this.applicationDetailService.generateOfferLetter(this.applicationId, $event).subscribe(
				() => {
					this.isGenerateNewOfferDisabled = false;
					this.isGenerateNewOfferShown = false;
					this.getApplicationOffers();

					this.toastService.show(
						this.translationService.instant('talent_acquisition.offer_letter_generated_successfully'),
						{
							classname: 'bg-success text-light',
							delay: TOAST_DEFAULT_DELAY,
						},
					);
				},
				() => {
					this.isGenerateNewOfferDisabled = false;
				},
			);
		}
	}

	// 0 rejected 1 accepted 2 pending 3 waiting
	getApplicationOffers(active: boolean = true, isApproversUpdate: boolean = false): void {
		if (this.applicationId) {
			this.isOfferApprovedByJobseeker = false;
			this.isOfferApprovedByApprovers = false;
			this.applicationDetailService
				.getApplicationOffersHistory(this.applicationId, this.application.current_stage.stage._id, active)
				.subscribe((data: HiringOfferModel[]) => {
					// if the request to get active then fill active offer
					if (active) {
						this.activeOffer = data.find((offer: HiringOfferModel) => {
							return offer.active_offer;
						});

						// if no active offer then show offer form
						if (!this.activeOffer) {
							this.isGenerateNewOfferShown = true;
							this.isOffersListShown = false;
						} else {
							this.isOffersListShown = true;
							this.activeOffer?.Approvers.sort(
								(firstApprover: ApproversData, secondApprover: ApproversData) => {
									return firstApprover.order - secondApprover.order;
								},
							);
							if (this.activeOffer.approved_by_approvers === 1) {
								this.isOfferApprovedByApprovers = true;
							}
							if (this.activeOffer.approved_by_jobseeker.approved === 1) {
								this.isOfferApprovedByJobseeker = true;
							}
							if (this.isOfferApprovedByApprovers && this.isOfferApprovedByJobseeker) {
								this.offerApproved.emit(true);
							} else {
								this.offerApproved.emit(false);
							}
						}
					}

					// to get new updated offer list
					if (typeof this.application.approvers !== 'undefined' || isApproversUpdate) {
						this.loadApplication();
					}
				});
		}
	}

	loadApplication(): void {
		this.talentAcquisitionService.getApplicationById(this.applicationId).subscribe(data => {
			this.updateActiveOfferApproversList(data.approvers);
		});
	}

	updateActiveOfferApproversList(approvers: ApproversData[]): void {
		this.activeOffer.Approvers = approvers.map((approver: ApproversData) => {
			return {
				_id: approver.approver._id,
				first_name: approver.approver.first_name,
				middle_name: approver.approver.middle_name,
				last_name: approver.approver.last_name,
				approved: approver.approved,
				reason: approver.reason,
				shared_at: approver.shared_at,
				order: approver.order,
			};
		});
	}

	offerShared($event: any): void {
		this.applicationDetailService.shareOfferLetter($event).subscribe(() => {
			this.getApplicationOffers(true, $event.isApproversUpdate);
			if (!$event.canUpdateApprovers) {
				this.toastService.show(
					this.translationService.instant('talent_acquisition.offer_shared_with_approver'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			}
		});
	}

	offerApproversUpdated($event: any): void {
		const canUpdateApprovers = this.currentUserService.hasPermission(ADMIN_ROLES.JOB_APPLICATION_UPDATE_APPROVERS);
		if (canUpdateApprovers) {
			this.applicationDetailService.updateOfferApprovers($event).subscribe(() => {
				this.toastService.show(
					this.translationService.instant('talent_acquisition.offer_approvers_updated_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);

				this.offerShared({
					selectedOfferId: $event.selectedOfferId,
					isApproversFirst: $event.isApproversFirst,
					canUpdateApprovers,
					isApproversUpdate: true,
				});
			});
		} else {
			this.offerShared({
				selectedOfferId: $event.selectedOfferId,
				isApproversFirst: $event.isApproversFirst,
				isApproversUpdate: false,
			});
		}
	}

	regenerateNewOfferClicked(): void {
		this.isGenerateNewOfferShown = true;
		this.isOffersListShown = false;
	}
}
