import { JobSeekerModule } from '../../job-seeker/job-seeker.module';
import { NgModule } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TalentAcquisitionRoutingModule } from './talent-acquisition-routing.module';
import { StagesListComponent } from './stages/stages-list/stages-list.component';
import { SharedModule } from '@shared/shared.module';
import { NgbButtonsModule, NgbDatepickerModule, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ApplicationPageComponent } from './application-page/application-page.component';
import { ApplicationStagesComponent } from './application-page/application-stages/application-stages.component';
import { ApplicationSubStagesComponent } from './application-page/application-sub-stages/application-sub-stages.component';
import { ApplicationProfileComponent } from './application-page/application-sub-stages/application-profile/application-profile.component';
import { ApplicationHiringProcessComponent } from './application-page/application-sub-stages/application-hiring-process/application-hiring-process.component';
import { ApplicationProcessLogsComponent } from './application-page/application-sub-stages/application-process-logs/application-process-logs.component';
import { ApplicationTeamFeedsComponent } from './application-page/application-sub-stages/application-team-feeds/application-team-feeds.component';
import { ApplicationRatingComponent } from './application-page/application-sub-stages/application-rating/application-rating.component';
import { ApplicantCardComponent } from './stages/applicant-card/applicant-card.component';
import { NgbCollapseModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FoldersComponent } from './folders/folders.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';
import { JobApplicantLookingStatusComponent } from './suggested-candidates/job-applicant-looking-status/job-applicant-looking-status.component';
import { ApplicantMainInfoComponent } from './components/applicant-main-info/applicant-main-info.component';
import { InterviewActionComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-action-form.component';
import { ApplicationRatingHeaderComponent } from './application-page/application-sub-stages/application-rating/application-rating-header/application-rating-header.component';
import { ApplicationRatingReviewsComponent } from './application-page/application-sub-stages/application-rating/application-rating-reviews/application-rating-reviews.component';
import { RatingReviewComponent } from './application-page/application-sub-stages/application-rating/application-rating-reviews/rating-review/rating-review.component';
import { RatingReviewFormComponent } from './application-page/application-sub-stages/application-rating/application-rating-reviews/rating-review-form/rating-review-form.component';
import { ApplicantsTopBarComponent } from './components/applicants-top-bar/applicants-top-bar.component';
import { BulkFeedbackModalComponent } from './components/bulk-feedback-modal/bulk-feedback-modal.component';
import { BulkInterviewDetailsModalComponent } from './components/bulk-interview-details-modal/bulk-interview-details-modal.component';
import { SharedActionComponent } from './application-page/application-sub-stages/application-hiring-process/shared-action/shared-action.component';
import { ReviewsBarComponent } from './application-page/application-sub-stages/application-rating/application-rating-header/reviews-bar/reviews-bar.component';
import { UploadCandidateCvModalComponent } from './components/upload-candidate-cv-modal/upload-candidate-cv-modal.component';
import { ApplicantAnalysisComponent } from './applicant-analysis/applicant-analysis.component';
import { OfferActionFormComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/offer-action-form.component';
import { OfferDetailsFormComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/offer-details-form/offer-details-form.component';
import { CandidateOfferLettersListComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/candidate-offer-letters-list/candidate-offer-letters-list.component';
import { StatusApprovalsListComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/status-approvals-list/status-approvals-list.component';
import { SubmittedOfferStatusCardComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/submitted-offer-status-card/submitted-offer-status-card.component';
import { BoardingActionFormComponent } from './application-page/application-sub-stages/application-hiring-process/boarding-action-form/boarding-action-form.component';
import { ChecklistWithUploadFormComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-with-upload-action-form.component';
import { ActionsListPipe } from './application-page/application-sub-stages/application-hiring-process/actions-list.pipe';
import { OffersListHistoryComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/candidate-offer-letters-list/offers-list-history/offers-list-history.component';
import { EvaluationResultsComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results.component';
import { ChecklistItemComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.component';
import { ChecklistCategoryComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-category/checklist-category.component';
import { ChecklistModalComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-modal/checklist-modal.component';
import { AgencyModule } from 'src/app/modules/agency/agency.module';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { AddSurveyModalComponent } from '../survey-builder/add-survey-modal/add-survey-modal.component';
import { JobQuestionnaireFilterModalComponent } from './components/job-questionnaire-filter-modal/job-questionnaire-filter-modal.component';
import { DynamicDocumentModalComponent } from '../dynamic-document/dynamic-document-modal/dynamic-document-modal.component';
import { OfferBenefitsModalComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/offer-benefits-modal/offer-benefits-modal.component';
import { ChecklistWithUploadModalComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-modal/checklist-with-upload-action-modal.component';
import { MoveToUnsuccessfulModalComponent } from './application-page/application-sub-stages/application-hiring-process/move-to-unsuccessful-modal/move-to-unsuccessful-modal.component';
import { OnSiteCandidateSignatureComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/on-site-candidate-signature/on-site-candidate-signature.component';
import { SortingCriteriaModule } from '../sorting-criteria/sorting-criteria.module';
import { SurveyTableComponent } from '../survey-builder/survey-table/survey-table.component';
import { ShareOfferModalComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/candidate-offer-letters-list/share-offer-modal/share-offer-modal.component';
import { AssessmentActionFormComponent } from './application-page/application-sub-stages/application-hiring-process/assessment-action-form/assessment-action-form.component';
import { AssessmentResultComponent } from './application-page/application-sub-stages/application-hiring-process/assessment-action-form/assessment-result/assessment-result.component';
import { AssessmentDetailsComponent } from './application-page/application-sub-stages/application-hiring-process/assessment-action-form/assessment-details/assessment-details.component';
import { EvaluationApproversComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-approvers/evaluation-approvers.component';
import { InterviewListHistoryModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { EvaluationResultsModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results-modal/evaluation-results-modal.component';
import { EvaluationApproversModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-approvers/evaluation-approvers-modal/evaluation-approvers-modal.component';
import { InterviewSlotDetailsWithActionComponent } from './application-page/application-sub-stages/application-hiring-process/interview-slot-details-with-action/interview-slot-details-with-action.component';
import { InterviewActionBehalfOfCandidateComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-behalf-of-candidate/interview-action-behalf-of-candidate.component';
import { FolderModalComponent } from './candidate-search/folder-modal/folder-modal.component';
import { ProfileV2Module } from '@v2/profile-v2/profile-v2.module';
import { ApplicantActionsModule } from '@v2/applicant-v2/applicant-actions/applicant-actions.module';
import { InterviewerAvailabilityModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interviewer-availability-modal/interviewer-availability-modal.component';
import { ProcessLogStageInfoComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/process-log-stage-info.component';
import { InterviewProcessLogComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/interview-process-log/interview-process-log.component';
import { OfferProcessLogComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/offer-process-log/offer-process-log.component';
import { ChecklistProcessLogComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/checklist-process-log/checklist-process-log.component';
import { ChecklistItemProcessLogComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/checklist-process-log/checklist-item-process-log/checklist-item-process-log.component';
import { ProfileApprovalProcessLogComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/profile-approval-process-log/profile-approval-process-log.component';
import { AssessmentProcessLogComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/assessment-process-log/assessment-process-log.component';
import { AssessmentHistoryModalComponent } from './application-page/application-sub-stages/application-hiring-process/assessment-action-form/assessment-history-modal/assessment-history-modal.component';
import { ChecklistItemApproversModalComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item-approvers-modal/checklist-item-approvers-modal.component';
import { FullCalendarModule } from '@fullcalendar/angular';
import { InterviewersCalendarViewModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interviewers-calendar-view-modal/interviewers-calendar-view-modal.component';
import { InterviewSuggestedDatesComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-suggested-dates/interview-suggested-dates.component';
import { RescheduleInterviewRequestModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/reschedule-interview-request-modal/reschedule-interview-request-modal.component';
import { BulkFeedbackFileUploadCheckModalComponent } from './components/bulk-feedback-file-upload-check-modal/bulk-feedback-file-upload-check-modal.component';
import { BulkInterviewComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/bulk-interview/bulk-interview.component';

import { InviewsModule } from '@v2/inviews/inviews.module';
import { ApplicationDocumentsListDetailsComponent } from './application-page/application-sub-stages/application-documents-list-details/application-documents-list-details.component';
import { SettingsV2Module } from '@v2/settings-v2/settings-v2.module';
import { ApplicationTeamFeedsModalComponent } from './application-page/application-sub-stages/application-team-feeds-modal/application-team-feeds-modal.component';
import { SuggestedCandidateCardComponent } from './suggested-candidates/suggested-candidate-card/suggested-candidate-card.component';
import { ApplicantCardTagsComponent } from './stages/applicant-card/applicant-card-tags/applicant-card-tags.component';
import { InterviewerSuggestedDatesModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interviewer-suggested-dates-modal/interviewer-suggested-dates-modal.component';
import { OfferInvitationHistoryModalComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/offer-invitation-history-modal/offer-invitation-history-modal.component';
import { OnsiteInvitationOfferStatusComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/onsite-invitation-offer-status/onsite-invitation-offer-status.component';
import { ExtraFieldsV2Module } from '@v2/extra-fields-v2/extra-fields-v2.module';
import { CcStakeholderModule } from '@modules/v2/cc-stakeholder/stakeholder.module';
import { InternalDataHubModule } from '@modules/v2/internal-data-hub/internal-data-hub.module';
import { InterviewFormModalComponent } from '@modules/admin/talent-acquisition/interview-form-modal/interview-form-modal.component';
import { WeightedActionFormComponent } from './application-page/application-sub-stages/application-hiring-process/weighted-action-form/weighted-action-form.component';
import { ReferenceCheckFormComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/reference-check-form/reference-check-form.component';
import { AdditionalInputsItemFormComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/additional-inputs-item-form/additional-inputs-item-form.component';
import { EditInchargeModalComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/edit-incharge-modal/edit-incharge-modal.component';
import { ShlIntegrationModule } from '@modules/v2/jobs-v2/shl-integration/shl-integration.module';
import { HrAvatarIntegrationModule } from '@modules/v2/jobs-v2/custom-stages/hr-avatar/hr-avatar-integration.module';
import { ApplicationDetailsComponent } from './stages/application-details/application-details.component';
import { SharedCardsModule } from '@modules/v2/jobs-v2/interviews/components/cards/cards.module';
import { WeightedActionFormModalComponent } from './application-page/application-sub-stages/application-hiring-process/weighted-action-form/weighted-action-form-modal/weighted-action-form-modal.component';
import { ChecklistWithUploadActionHistoryModalComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-history-modal/checklist-with-upload-action-history-modal.component';
import { ChecklistWithUploadCategoriesHistoryComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-history-modal/checklist-with-upload-categories-history/checklist-with-upload-categories-history.component';
import { RejectionFormComponent } from './application-page/application-sub-stages/application-hiring-process/move-to-unsuccessful-modal/rejection-form/rejection-form.component';
import { SuggestedDateItemComponent } from './application-page/application-sub-stages/application-process-logs/process-log-stage-info/suggested-date-item/suggested-date-item.component';
import { AllApplicantsWeightedScoreModalComponent } from './application-page/application-sub-stages/application-hiring-process/all-applicants-weighted-score-modal/all-applicants-weighted-score-modal.component';
import { InternalApplicantCardComponent } from './application-page/application-sub-stages/application-hiring-process/internal-applicant-card/internal-applicant-card.component';
import { CourseApplicationPageComponent } from './course-application-page/course-application-page.component';
import { CourseApplicantTopBarComponent } from './components/course-applicant-top-bar/course-applicant-top-bar.component';

const declarations = [
	StagesListComponent,
	ApplicationPageComponent,
	ApplicationStagesComponent,
	ApplicationSubStagesComponent,
	ApplicationProfileComponent,
	ApplicationHiringProcessComponent,
	ApplicationProcessLogsComponent,
	ApplicationTeamFeedsComponent,
	ApplicationRatingComponent,
	ApplicantCardComponent,
	SuggestedCandidatesComponent,
	JobApplicantLookingStatusComponent,
	FoldersComponent,
	FolderModalComponent,
	ApplicantMainInfoComponent,
	InterviewActionComponent,
	ApplicationRatingHeaderComponent,
	ReviewsBarComponent,
	ApplicationRatingReviewsComponent,
	RatingReviewComponent,
	RatingReviewFormComponent,
	ApplicantsTopBarComponent,
	UploadCandidateCvModalComponent,
	ApplicantAnalysisComponent,
	BulkFeedbackModalComponent,
	BulkInterviewDetailsModalComponent,
	JobQuestionnaireFilterModalComponent,
	ChecklistWithUploadFormComponent,
	ChecklistWithUploadModalComponent,
	OfferActionFormComponent,
	OfferDetailsFormComponent,
	CandidateOfferLettersListComponent,
	StatusApprovalsListComponent,
	SubmittedOfferStatusCardComponent,
	BoardingActionFormComponent,
	ActionsListPipe,
	SharedActionComponent,
	OffersListHistoryComponent,
	ShareOfferModalComponent,
	EvaluationResultsComponent,
	ChecklistItemComponent,
	ChecklistCategoryComponent,
	ChecklistModalComponent,
	AddSurveyModalComponent,
	SurveyTableComponent,
	OfferBenefitsModalComponent,
	DynamicDocumentModalComponent,
	DynamicDocumentModalComponent,
	OnSiteCandidateSignatureComponent,
	MoveToUnsuccessfulModalComponent,
	ProcessLogStageInfoComponent,
	InterviewProcessLogComponent,
	OfferProcessLogComponent,
	ChecklistProcessLogComponent,
	ChecklistItemProcessLogComponent,
	ProfileApprovalProcessLogComponent,
	BulkFeedbackFileUploadCheckModalComponent,
	ChecklistItemApproversModalComponent,
	BulkInterviewComponent,
	InterviewFormModalComponent,
	CourseApplicantTopBarComponent,
];
@NgModule({
	declarations: [
		...declarations,
		AssessmentActionFormComponent,
		AssessmentResultComponent,
		AssessmentDetailsComponent,
		EvaluationApproversComponent,
		InterviewListHistoryModalComponent,
		EvaluationResultsModalComponent,
		EvaluationApproversModalComponent,
		InterviewSlotDetailsWithActionComponent,
		InterviewActionBehalfOfCandidateComponent,
		InterviewerAvailabilityModalComponent,
		AssessmentProcessLogComponent,
		AssessmentHistoryModalComponent,
		InterviewersCalendarViewModalComponent,
		InterviewSuggestedDatesComponent,
		RescheduleInterviewRequestModalComponent,
		ApplicationDocumentsListDetailsComponent,
		ApplicationTeamFeedsModalComponent,
		SuggestedCandidateCardComponent,
		ApplicantCardTagsComponent,
		InterviewerSuggestedDatesModalComponent,
		OfferInvitationHistoryModalComponent,
		OnsiteInvitationOfferStatusComponent,
		WeightedActionFormComponent,
		ReferenceCheckFormComponent,
		AdditionalInputsItemFormComponent,
		EditInchargeModalComponent,
		ApplicationDetailsComponent,
		WeightedActionFormModalComponent,
		ChecklistWithUploadActionHistoryModalComponent,
		ChecklistWithUploadCategoriesHistoryComponent,
		RejectionFormComponent,
		SuggestedDateItemComponent,
		AllApplicantsWeightedScoreModalComponent,
		InternalApplicantCardComponent,
		CourseApplicationPageComponent,
	],
	imports: [
		CommonModule,
		TalentAcquisitionRoutingModule,
		SharedModule,
		JobSeekerModule,
		NgbModule,
		NgbTooltipModule,
		ReactiveFormsModule,
		NgbCollapseModule,
		NgbButtonsModule,
		NgbDatepickerModule,
		AgencyModule,
		AnalyticsModule,
		SortingCriteriaModule,
		ProfileV2Module,
		ApplicantActionsModule,
		FullCalendarModule,
		InviewsModule,
		SettingsV2Module,
		ExtraFieldsV2Module,
		CcStakeholderModule,
		InternalDataHubModule,
		ShlIntegrationModule,
		HrAvatarIntegrationModule,
		SharedCardsModule,
		ShlIntegrationModule,
	],
	exports: [
		declarations,
		InterviewSuggestedDatesComponent,
		RejectionFormComponent,
		OnsiteInvitationOfferStatusComponent,
	],
	providers: [DatePipe],
})
export class TalentAcquisitionModule {}
