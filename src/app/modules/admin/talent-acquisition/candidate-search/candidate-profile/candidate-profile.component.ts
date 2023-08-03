import { ActivatedRoute } from '@angular/router';
import { Component, Input, OnInit } from '@angular/core';
import { CandidateSearchService } from '../services/candidate-search.service';
import { Profile } from '@shared/models/profile.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '@shared/services/toast/toast.service';
import { TalentAcquisitionService } from '../../services/talent-acquisition.service';
import {
	RegistrationForm,
	RegistrationFormSection,
	RegistrationFormStep,
} from '@shared/models/registration-form.model';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { ProfileService } from '../../../../job-seeker/profile/services/profile.service';
import { TagsService } from 'src/app/modules/job-seeker/profile/profile-components/tags/services/tags.service';
import { COMPOSITE, TOAST_DEFAULT_DELAY } from '@shared/constants/general';
import { AcceptProfileModalComponent } from '@shared/components/accept-profile-modal/accept-profile-modal.component';
import { ReasonInputModalComponent } from '@shared/components/reason-input-modal/reason-input-modal.component';
import { WebsiteSettings } from '@shared/models/web-site-settings.model';
import { WebsiteSettingsService } from '@shared/services/website-settings/website-settings.service';
import { Location } from '@angular/common';
import { ApplicationDetailService } from '../../application-page/application-detail.service';
import { Admin } from '@shared/models/job-post.model';
import { PublicAction } from '@shared/models/public-action-modal';

@Component({
	selector: 'hyr-candidate-profile',
	templateUrl: './candidate-profile.component.html',
	styleUrls: ['./candidate-profile.component.scss'],
})
export class CandidateProfileComponent implements OnInit {
	@Input() extendedFields: any = {};
	profile!: Profile;
	customSections: RegistrationFormSection[] = [];
	applicantObject!: any;
	actions = [
		'rate_applicant',
		'add_to_folder',
		'show_applicant_cv',
		'add_tag',
		'profile_video',
		'show_applicant_history',
		'apply_applicant',
		'move_candidate_to_blacklist',
		'remove_candidate_from_blacklist',
	];
	applicationId?: string;
	action?: string;
	approver?: Admin;
	websiteSettings!: WebsiteSettings;

	constructor(
		private route: ActivatedRoute,
		private candidateSearchService: CandidateSearchService,
		public modalService: NgbModal,
		public talentAcquisitionService: TalentAcquisitionService,
		private toastService: ToastService,
		private tagsService: TagsService,
		private profileService: ProfileService,
		private websiteSettingsService: WebsiteSettingsService,
		private location: Location,
		private applicationDetailService: ApplicationDetailService,
	) {}

	ngOnInit(): void {
		const id = this.route.snapshot.params.id;
		this.applicationId = this.route.snapshot.queryParams.application;
		this.action = this.route.snapshot.queryParams.action;
		if (id) {
			this.loadCandidateData(id);
		}
		if (this.action) {
			this.loadActionDetails();
		}
		this.loadWebsiteSettings();
	}

	loadWebsiteSettings(): void {
		this.websiteSettingsService.websiteSettingsObservable$.subscribe(websiteSettings => {
			this.websiteSettings = websiteSettings;
		});
	}

	loadActionDetails(): void {
		this.applicationDetailService.getSharedActionDetails(this.action || '').subscribe((data: PublicAction) => {
			this.approver = data.approver;
		});
	}

	generateApplicantObject(profile: Profile): any {
		return {
			_id: profile?._id,
			jobseeker: profile,
		};
	}

	loadCandidateData(id: string): void {
		this.candidateSearchService.profile(id, this.action).subscribe(result => {
			this.profile = result;
			// call dynamic registration form fields schema just for new dynamic reg forms
			if (result.registration_form?.dynamic_registration_form) {
				this.getRegistrationFormDetails(result.registration_form._id);
			}
			this.applicantObject = this.generateApplicantObject(this.profile);
		});
	}

	addTags(event: { tags: (string | { label: string })[] }): void {
		if (event.tags.length) {
			event.tags = event.tags.map(tag => {
				if (typeof tag === 'string') {
					return { label: tag };
				}
				return tag;
			});
		}
		const tags = this.tagsService.concatenateTags(event, this.profile);
		this.profile.tags = [...tags];
		this.submitTags(tags, this.profile._id);
	}

	submitTags(tags: any, id: string): void {
		this.candidateSearchService.submitTags(id, tags).subscribe(() => {
			this.toastService.show('candidate_search.tags_success', {
				classname: 'bg-success text-light',
				delay: TOAST_DEFAULT_DELAY,
			});
			this.closeModal();
			this.loadCandidateData(this.profile._id);
		});
	}

	closeModal(): void {
		this.modalService.dismissAll();
	}

	getRegistrationFormDetails(id: string): void {
		this.profileService.getProfileSchema(id).subscribe((data: RegistrationForm) => {
			const customSteps = data.steps
				.map((step: RegistrationFormStep) => {
					// generate array of custom field with custom composites and their children fields
					return step.sections
						.map((section: RegistrationFormSection) => {
							const customFields: DynamicInput[] = [];
							section.fields.forEach((field: DynamicInput) => {
								// get the composite if at least on of its children is custom
								if (field.type === COMPOSITE) {
									const customCompositeFields: DynamicInput[] = [];
									if (field.pre_defined) {
										this.extendedFields[field.key] = field?.children?.filter(
											(compositeField: DynamicInput) => {
												return !compositeField.pre_defined;
											},
										);
									}

									// this.extendedFields = { ...JSON.parse(JSON.stringify(this.extendedFields)) };
									if (!field.pre_defined) {
										field.children?.forEach((compositeField: DynamicInput) => {
											if (!compositeField.pre_defined) {
												customCompositeFields.push(compositeField);
											}
										});
										field.children = customCompositeFields;
										if (field.children.length) {
											customFields.push(field);
										}
									}
								} else if (!field.pre_defined) {
									customFields.push(field);
								}
							});
							section.fields = customFields;

							return section;
						})
						.filter((customSection: RegistrationFormSection) => {
							return customSection.fields?.length;
						});
				})
				.filter((customSection: RegistrationFormSection[]) => {
					return customSection.length;
				});
			// flatten all steps sections into one array
			this.customSections = [].concat.apply([], customSteps as any);
		});
	}

	openAcceptRejectModal(accept: boolean): void {
		const modalConfigInput = {
			labels: {
				modalTitle: '',
				textAreaLabel: '',
				confirmButtonLabel: 'talent_acquisition.save',
				cancelButtonLabel: 'talent_acquisition.cancel',
			},
			validation: {
				required: true,
				min: 10,
				max: 255,
			},
		};
		let modalReference: NgbModalRef;
		if (accept) {
			modalReference = this.modalService.open(AcceptProfileModalComponent);
			modalConfigInput.validation.required = this.websiteSettings?.acceptance_reason_required;
			modalReference.componentInstance.isApproveReasonRequired = this.websiteSettings?.acceptance_reason_required;
		} else {
			modalConfigInput.labels.modalTitle = 'talent_acquisition.reject_profile';
			modalConfigInput.labels.textAreaLabel = 'talent_acquisition.reason_for_rejection';
			modalConfigInput.validation.required = true;
			modalReference = this.modalService.open(ReasonInputModalComponent);
			modalReference.componentInstance.config = modalConfigInput;
		}
		modalReference.result.then((result: { comment: string; dates?: Date[]; timezone?: string }) => {
			// accept returns  event: {comment:string,dates?:Date[],timezone?:string}
			this.modalConfirmed(accept, result);
		});
	}

	modalConfirmed(accept: boolean, event: { comment: string; dates?: Date[]; timezone?: string }): void {
		if (accept && this.applicationId) {
			// accept
			this.talentAcquisitionService
				.acceptApplicant(
					this.applicationId,
					event.comment,
					{ dates: event.dates, timezone: event.timezone },
					this.approver?._id,
				)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_accepted_successfully', {
						classname: 'bg-success text-light',
					});
					this.location.back();
				});
		} else if (this.applicationId) {
			// reject
			this.talentAcquisitionService
				.rejectApplicant(this.applicationId, event.comment, this.approver?._id)
				.subscribe(() => {
					this.toastService.show('talent_acquisition.profile_rejected_successfully', {
						classname: 'bg-success text-light',
					});
					this.location.back();
				});
		}
	}
}
