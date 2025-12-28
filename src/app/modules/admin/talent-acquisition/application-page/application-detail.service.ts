import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { apiPaths } from '@shared/api-paths';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import {
	HiringOfferModel,
	inviteCandidateForOnsiteSignaturePayload,
	OnsiteInvitationModel,
} from '@shared/models/hiring-offer.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
import {
	BenefitsDetails,
	CalculatedBenefit,
	CalculatedBenefits,
	CalculatedBenefitsResponse,
} from '@shared/models/benefits.model';
import { ApplicantDocument, JobOffer } from '@shared/models/applicant';
import { JOB_OFFER_LINK_TYPES } from '@shared/constants/general';
import { isNotNullable } from '@shared/utilities/object';

import { TranslateService } from '@ngx-translate/core';
import { Stage } from '@shared/models/stages.model';
import { USER_TYPES } from '@shared/constants/users';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MODAL_TYPES, ModalComponent } from '@shared/components/modal/modal.component';
import {
	DOC_EXTENSIONS,
	DROPDOWN_VALUES,
	DROPDOWN_VALUES_SECTION_TYPES,
	EXCEL_EXTENSIONS,
	INPUT_BUILDER_TYPES,
} from '@shared/constants/inputs';
import { adjustDateByDays, generateDateObject } from '@shared/utilities/dates';
import { DynamicInput } from '@shared/models/dynamic-input.model';
import { Timezone } from '@shared/models/timezones.model';
import { TimezonesService } from '@shared/services/timezones/timezones.service';
import { SalaryPosition } from '@shared/models/salary-scale.model';
import { OfferDocument, PublicAction } from '@shared/models/public-action-modal';
@Injectable({
	providedIn: 'root',
})
export class ApplicationDetailService {
	constructor(
		private http: HttpClient,
		private currentUserService: CurrentUserService,
		private translationService: TranslateService,
		public modalService: NgbModal,
		private timezonesService: TimezonesService,
	) {}

	getCurrentStageName(stages_clone: Stage[], id: string): string {
		const currentStageClone = stages_clone?.find(stage => stage._id === id);
		return (
			currentStageClone?.translations?.[this.currentUserService.getCurrentLanguage()?.toUpperCase()]?.name ||
			currentStageClone?.name ||
			this.translationService.instant('job_seeker.offer')
		);
	}

	/**
	 * get offer letters list
	 * @return Observable
	 */
	getOfferLetters(filter: {} = {}): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.getAll, { params: filter }).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get salary scale units
	 * @return Observable
	 */
	getSalaryScaleUnits(): Observable<any> {
		return this.http.get(apiPaths.admin.offerSettings.salaryScaleLevels).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * calculate benefits
	 * @return Observable
	 */
	calculateBenefits(applicationId: string, params?: any): Observable<CalculatedBenefitsResponse> {
		return this.http
			.get<CalculatedBenefitsResponse>(
				`${apiPaths.admin.offerSettings.calculateBenefits.replace('{id}', applicationId)}`,
				params ? { params } : {},
			)
			.pipe(
				map((data: CalculatedBenefitsResponse) => {
					data.all_benefits.forEach((row: CalculatedBenefits) => {
						row.benefits.forEach((benefit: CalculatedBenefit) => {
							benefit.name =
								benefit.translations?.[
									this.currentUserService.getCurrentLanguage().toUpperCase()
								]?.name;
							if (!benefit.name) {
								benefit.name = benefit.translations.EN.name || benefit.translations.AR.name;
							}
							benefit.sub_benefits?.forEach((subBenefit: CalculatedBenefit) => {
								subBenefit.name =
									subBenefit.translations?.[
										this.currentUserService.getCurrentLanguage().toUpperCase()
									]?.name;
								if (!subBenefit.name) {
									subBenefit.name =
										subBenefit.translations.EN.name || subBenefit.translations.AR.name;
								}
							});
						});
					});
					return data;
				}),
			);
	}

	getSharedActionDetails(id: string): Observable<PublicAction> {
		return this.http
			.get<PublicAction>(apiPaths.admin.talentAcquisition.getPublicSharedAction.replace('{id}', id))
			.pipe(
				map((data: PublicAction) => {
					if (data?.selected_offer_documents) {
						data.selected_offer_documents = this.mapOfferDocuments({
							id,
							offerDocuments: data.selected_offer_documents,
						});
					}
					return data;
				}),
			);
	}

	mapOfferDocuments({ offerDocuments, id }: { offerDocuments: OfferDocument[]; id: string }): OfferDocument[] {
		return offerDocuments.map(doc => {
			return {
				...doc,
				fileKey: doc.file,
				file: `${apiPaths.files.getFile.replace('{file_key}', doc.file)}&public_action_id=${id}`,
				viewer: [...EXCEL_EXTENSIONS, ...DOC_EXTENSIONS].includes(doc.type) ? 'office' : 'google',
				isImg: doc.mimetype?.startsWith('image'),
			};
		});
	}

	/**
	 * preview document-based offer letter
	 * @return Observable
	 */
	previewOfferLetterDocument(applicationId: string, offerData: any): Observable<any> {
		return this.http
			.get(apiPaths.admin.talentAcquisition.previewJobOfferDocument.replace('{id}', applicationId), {
				params: offerData,
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * generate new offer letter
	 * @return Observable
	 */
	generateOfferLetter(applicationId: string, offerData: any): Observable<any> {
		return this.http
			.post(apiPaths.admin.talentAcquisition.generateJobOffer.replace('{id}', applicationId), offerData)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * get applications offers
	 * @return Observable
	 */
	getApplicationOffersHistory(
		applicationId: string,
		currentStageId: string,
		active: boolean = true,
		withDeleted: boolean = false,
		sort?: string,
	): Observable<any> {
		return this.http.get<HiringOfferModel[]>(
			apiPaths.admin.talentAcquisition.getApplicationOffersHistory.replace('{id}', applicationId),
			{
				params: {
					stage: currentStageId,
					active,
					...(sort && { sort }),
					with_deleted: withDeleted,
				},
			},
		);
	}

	/**
	 * share offer letter with approvals | candidate
	 * @return Observable
	 */
	shareOfferLetter($event: any): Observable<any> {
		const shareWithApi = $event.isApproversFirst
			? {
					link: apiPaths.admin.talentAcquisition.shareOfferWithApprovers.replace(
						'{id}',
						$event.selectedOfferId,
					),
					type: JOB_OFFER_LINK_TYPES.SHARE_WITH_APPROVERS,
			  }
			: {
					link: apiPaths.admin.talentAcquisition.shareOfferWithCandidate.replace(
						'{id}',
						$event.selectedOfferId,
					),
					type: JOB_OFFER_LINK_TYPES.SHARE_WITH_CANDIDATE,
			  };

		return this.http
			.put(shareWithApi.link, {
				expiry_date: $event.expiry_date,
				timezone: this.timezonesService.getTimeZoneName(),
			})
			.pipe(
				map(data => {
					return { data, type: shareWithApi.type };
				}),
			);
	}

	/**
	 * update offer approvers
	 * @return Observable
	 */
	updateOfferApprovers($event: any): Observable<any> {
		return this.http.put(
			apiPaths.admin.talentAcquisition.updateOfferApprovers.replace('{id}', $event.applicationId),
			{
				approvers: $event.approvers.levels.map((approver: { approver: string }, index: number) => {
					return {
						approver: approver.approver,
						order: index,
					};
				}),
			},
		);
	}

	/**
	 * generate salary scale
	 * @return Observable
	 */
	generateSalaryScale(params?: any): Observable<any> {
		return this.http.get(`${apiPaths.admin.offerSettings.generateSalaryRange}`, params ? { params } : {}).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * get offer information
	 * @return Observable
	 */
	getOfferInformation(applicationId: string): Observable<any> {
		return this.http.get(apiPaths.admin.talentAcquisition.offerInformation.replace('{id}', applicationId)).pipe(
			map((data: any) => {
				return data;
			}),
		);
	}

	/**
	 * do action on offer from recruiter side
	 * @return Observable
	 */
	offerActionForApprovers(body?: any): Observable<any> {
		return this.http
			.put(apiPaths.admin.talentAcquisition.offerActionForApprovers.replace('{id}', body.offerId), body, {
				params: { ...(isNotNullable(body.approverId) && { approverId: body.approverId }) },
			})
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * do action on offer from jobseeker side
	 * @return Observable
	 */
	offerActionForSeeker(body?: any): Observable<any> {
		return this.http
			.put(
				apiPaths.admin.talentAcquisition.offerActionForSeeker.replace('{id}', body.offerId),
				{ ...body, timezone: this.timezonesService.getTimeZoneName() },
				{
					params: { ...(isNotNullable(body.approverId) && { approverId: body.approverId }) },
				},
			)
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	onSiteCandidateAction({
		offerId,
		action,
		reason,
	}: {
		offerId: string;
		action: number;
		reason?: string;
	}): Observable<JobOffer> {
		return this.http.put<JobOffer>(
			apiPaths.admin.talentAcquisition.onSiteCandidateAction.replace('{id}', offerId),
			{
				action,
				...(reason && { reason }),
			},
		);
	}

	/**
	 * get list of shared offers
	 * @return Observable
	 */
	sharedOffersList(params: any = {}): Observable<any> {
		return this.http
			.get<any>(`${apiPaths.admin.talentAcquisition.sharedOffersList}?sort=created_at:-1`, { params })
			.pipe(
				map((data: any) => {
					return data;
				}),
			);
	}

	/**
	 * check if the user can add his signature to the offer
	 * @return Observable
	 */
	requiredApproveOfferFields(params: { offerId: string; query?: string }): Observable<any> {
		return this.http.get(
			`${apiPaths.admin.talentAcquisition.requiredApproveOfferFields.replace('{id}', params.offerId)}?${
				params.query
			}`,
		);
	}

	onSiteCandidateSign(
		id: string,
		body: {
			signature_image: string;
			pad_signature: string;
			initial_signature_image?: string;
			initial_pad_signature?: string;
		},
	): Observable<JobOffer> {
		if (body.signature_image) {
			body.pad_signature = '';
		}
		if (body.initial_signature_image) {
			body.initial_pad_signature = '';
		}
		return this.http.put<JobOffer>(apiPaths.admin.talentAcquisition.onSiteCandidateSign.replace('{id}', id), body);
	}

	createOfferBenefits({
		payload,
		job_offer,
	}: {
		payload: {
			stage: string;
			job_application: string;
			benefits_details: BenefitsDetails;
		};
		job_offer: string;
	}): Observable<void> {
		return this.http.post<void>(apiPaths.admin.offerSettings.createOfferBenefits.replace('{id}', job_offer), {
			...payload,
		});
	}

	translateRoles(documents: ApplicantDocument[]): ApplicantDocument[] {
		const lang = this.currentUserService.getCurrentLanguage()?.toUpperCase() || 'EN';
		const comma = this.translationService.instant('others.comma_v4');
		documents.forEach(document => {
			if (document.created_by.type === USER_TYPES.ADMIN) {
				document.roles = document.created_by.roles
					.map(({ translations, name }) => translations?.[lang]?.name || name)
					.join(comma);
			}
		});
		return [...documents];
	}

	inviteCandidateForOnsiteSignature({
		body,
	}: {
		body: inviteCandidateForOnsiteSignaturePayload;
	}): Observable<HiringOfferModel> {
		return this.http.post<HiringOfferModel>(apiPaths.admin.talentAcquisition.onSiteSignatureInvitation, body);
	}

	doActionOnSiteSignatureInvitation({
		body,
	}: {
		body: {
			action: number;
			public_action_id: string;
			reason?: string;
		};
	}): Observable<HiringOfferModel> {
		return this.http.post<HiringOfferModel>(apiPaths.admin.talentAcquisition.onSiteSignatureInvitationAction, body);
	}

	getOfferHistoryInvitations({ offerId }: { offerId: string }): Observable<OnsiteInvitationModel[]> {
		return this.http.get<OnsiteInvitationModel[]>(
			apiPaths.admin.talentAcquisition.offerInvitationsHistory.replace('{id}', offerId),
		);
	}

	loadInvitationModal({ timezones }: { timezones: Timezone[] }): NgbModalRef {
		const modalReference = this.modalService.open(ModalComponent);
		modalReference.componentInstance.header = this.translationService.instant(
			'talent_acquisition.onsite_invitation_header',
		);
		modalReference.componentInstance.body = this.translationService.instant(
			'talent_acquisition.onsite_invitation_body',
		);
		modalReference.componentInstance.type = MODAL_TYPES.FORM;
		modalReference.componentInstance.confirmationType = 'submit';
		modalReference.componentInstance.inputs = this.onsiteInvitationSchema({ timezones });

		return modalReference;
	}

	onsiteInvitationSchema({ timezones }: { timezones: Timezone[] }): DynamicInput[] {
		return [
			{
				key: 'location',
				label: 'talent_acquisition.location',
				type: INPUT_BUILDER_TYPES.DROPDOWN_VALUES,
				dropdown_values_key: DROPDOWN_VALUES.LOCATIONS,
				dropdown_values_type: DROPDOWN_VALUES_SECTION_TYPES.JOB_SEEKER,
				validations: {
					exists: true,
				},
			},
			{
				key: 'date',
				label: 'talent_acquisition.date',
				type: INPUT_BUILDER_TYPES.DATE,
				validations: {
					min: generateDateObject(adjustDateByDays({ days: 2 })),
					exists: true,
				},
			},
			{
				key: 'time',
				label: 'talent_acquisition.time',
				type: INPUT_BUILDER_TYPES.TIME_PICKER,
				validations: {
					exists: true,
				},
			},
			{
				key: 'timezone',
				label: 'talent_acquisition.timezone',
				type: INPUT_BUILDER_TYPES.DROPDOWN_LIST,
				options: timezones.map(({ name }) => {
					return {
						_id: name,
						option: this.translationService.instant(`interview.timezone.${name}`),
					};
				}),
				validations: {
					exists: true,
				},
			},
		];
	}

	calculateSalaryPosition({
		applicationId,
		params,
	}: {
		applicationId: string;
		params?: { units?: string[]; use_preferred_currency?: string };
	}): Observable<SalaryPosition> {
		const queryParams = params ? { params } : {};

		return this.http.get<SalaryPosition>(
			`${apiPaths.admin.offerSettings.calculateSalaryPosition.replace('{id}', applicationId)}`,
			queryParams,
		);
	}
}
