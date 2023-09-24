import { CandidateProfileComponent } from './candidate-search/candidate-profile/candidate-profile.component';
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
import { ApplicationGeneralInformationComponent } from './application-page/application-general-information/application-general-information.component';
import { ApplicationProfileComponent } from './application-page/application-sub-stages/application-profile/application-profile.component';
import { ApplicationHiringProcessComponent } from './application-page/application-sub-stages/application-hiring-process/application-hiring-process.component';
import { ApplicationProcessLogsComponent } from './application-page/application-sub-stages/application-process-logs/application-process-logs.component';
import { ApplicationTeamFeedsComponent } from './application-page/application-sub-stages/application-team-feeds/application-team-feeds.component';
import { ApplicationRatingComponent } from './application-page/application-sub-stages/application-rating/application-rating.component';
import { ApplicantCardComponent } from './stages/applicant-card/applicant-card.component';
import { ApplicantActionsListComponent } from './stages/applicant-card/applicant-actions-list/applicant-actions-list.component';
import { RatingModalComponent } from './stages/action-modals/rating-modal/rating-modal.component';
import { ProfileVideoModalComponent } from './stages/action-modals/profile-video-modal/profile-video-modal.component';
import { TagsModalComponent } from './stages/action-modals/tags-modal/tags-modal.component';
import { AddToFolderModalComponent } from './stages/action-modals/add-to-folder-modal/add-to-folder-modal.component';
import { ShortToJobModalComponent } from './stages/action-modals/short-to-job-modal/short-to-job-modal.component';
import { NgbCollapseModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { FoldersComponent } from './folders/folders.component';
import { SuggestedCandidatesComponent } from './suggested-candidates/suggested-candidates.component';
import { CandidateCardComponent } from './suggested-candidates/candidate-card/candidate-card.component';
import { JobApplicantLookingStatusComponent } from './suggested-candidates/job-applicant-looking-status/job-applicant-looking-status.component';
import { ApplicantMainInfoComponent } from './components/applicant-main-info/applicant-main-info.component';
import { CandidateHistoryModalComponent } from './stages/action-modals/candidate-history-modal/candidate-history-modal.component';
import { CandidateHistoryItemComponent } from './stages/action-modals/candidate-history-modal/candidate-history-item/candidate-history-item.component';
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
import { ApplyToJobModalComponent } from './stages/action-modals/apply-to-job-modal/apply-to-job-modal.component';
import { SharedOfferActionsListComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/shared-offer-actions-list.component';
import { OffersListHistoryComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/candidate-offer-letters-list/offers-list-history/offers-list-history.component';
import { EvaluationResultsComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results.component';
import { ChecklistItemComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-item.component';
import { ChecklistCategoryComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-category/checklist-category.component';
import { ChecklistModalComponent } from './application-page/application-sub-stages/application-hiring-process/checklist-with-upload-action-form/checklist-item/checklist-modal/checklist-modal.component';
import { AgencyModule } from 'src/app/modules/agency/agency.module';
import { AnalyticsModule } from '@shared/components/analytics/analytics.module';
import { AddRankModalComponent } from './stages/action-modals/add-rank-modal/add-rank-modal.component';
import { MoveCandidateToNextStageModalComponent } from './stages/action-modals/move-candidate-to-next-stage-modal/move-candidate-to-next-stage-modal.component';
import { MoveCandidateToPreviousStageModalComponent } from './stages/action-modals/move-candidate-to-previous-stage-modal/move-candidate-to-previous-stage-modal.component';
import { ConfirmRankModalComponent } from './stages/action-modals/add-rank-modal/confirm-rank-modal/confirm-rank-modal.component';
import { AddSurveyModalComponent } from '../survey-builder/add-survey-modal/add-survey-modal.component';
import { InternalDatabaseSectionComponent } from './suggested-candidates/internal-database-section/internal-database-section.component';
import { InternalDatabaseItemComponent } from './suggested-candidates/internal-database-section/internal-database-item/internal-database-item.component';
import { InviteCandidateToJobModalComponent } from './stages/action-modals/invite-candidate-to-job-modal/invite-candidate-to-job-modal.component';
import { CalculateBenchmarkFormComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/calculate-benchmark-form/calculate-benchmark-form.component';
import { JobQuestionnaireFilterModalComponent } from './components/job-questionnaire-filter-modal/job-questionnaire-filter-modal.component';
import { DynamicDocumentModalComponent } from '../dynamic-document/dynamic-document-modal/dynamic-document-modal.component';
import { OfferBenefitsModalComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/offer-benefits-modal/offer-benefits-modal.component';
import { ApplicationDocumentsComponent } from './application-page/application-sub-stages/application-documents/application-documents.component';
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
import { AcceptRejectInterviewModalComponent } from './stages/action-modals/accept-reject-interview-modal/accept-reject-interview-modal.component';
import { InterviewListHistoryModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-list-history-modal/interview-list-history-modal.component';
import { InterviewDetailsComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-details/interview-details.component';
import { EvaluationResultsModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-results/evaluation-results-modal/evaluation-results-modal.component';
import { EvaluationApproversModalComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-form/evaluation-approvers/evaluation-approvers-modal/evaluation-approvers-modal.component';
import { InterviewSlotDetailsWithActionComponent } from './application-page/application-sub-stages/application-hiring-process/interview-slot-details-with-action/interview-slot-details-with-action.component';
import { InterviewActionBehalfOfCandidateComponent } from './application-page/application-sub-stages/application-hiring-process/interview-action-behalf-of-candidate/interview-action-behalf-of-candidate.component';
import { ApplicationDocumentsModalComponent } from './application-page/application-sub-stages/application-documents/application-documents-modal/application-documents-modal.component';
import { ApplicationDocumentsListComponent } from './application-page/application-sub-stages/application-documents/application-documents-list/application-documents-list.component';
import { SharedOfferActionItemComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/shared-offer-action-item/shared-offer-action-item.component';
import { SharedButtonsComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/shared-buttons/shared-buttons.component';
import { SharedFilterActionsComponent } from './application-page/application-sub-stages/application-hiring-process/offer-action-form/shared-offer-actions-list/shared-filter-actions/shared-filter-actions.component';
import { FolderModalComponent } from './candidate-search/folder-modal/folder-modal.component';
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
import { InviewsModule } from '@v2/inviews/inviews.module';

const declarations = [
	StagesListComponent,
	ApplicationPageComponent,
	ApplicationStagesComponent,
	ApplicationSubStagesComponent,
	ApplicationGeneralInformationComponent,
	ApplicationProfileComponent,
	ApplicationHiringProcessComponent,
	ApplicationProcessLogsComponent,
	ApplicationTeamFeedsComponent,
	ApplicationRatingComponent,
	ApplicantCardComponent,
	ApplicantActionsListComponent,
	RatingModalComponent,
	ProfileVideoModalComponent,
	TagsModalComponent,
	AddToFolderModalComponent,
	ShortToJobModalComponent,
	SuggestedCandidatesComponent,
	CandidateCardComponent,
	JobApplicantLookingStatusComponent,
	FoldersComponent,
	FolderModalComponent,
	ApplicantMainInfoComponent,
	CandidateHistoryModalComponent,
	CandidateHistoryItemComponent,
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
	CandidateCardComponent,
	ApplyToJobModalComponent,
	SharedOfferActionsListComponent,
	OffersListHistoryComponent,
	ShareOfferModalComponent,
	EvaluationResultsComponent,
	CandidateProfileComponent,
	ChecklistItemComponent,
	ChecklistCategoryComponent,
	ChecklistModalComponent,
	AddRankModalComponent,
	MoveCandidateToNextStageModalComponent,
	MoveCandidateToPreviousStageModalComponent,
	AcceptRejectInterviewModalComponent,
	AddSurveyModalComponent,
	SurveyTableComponent,
	ConfirmRankModalComponent,
	InternalDatabaseSectionComponent,
	InternalDatabaseItemComponent,
	InviteCandidateToJobModalComponent,
	CalculateBenchmarkFormComponent,
	OfferBenefitsModalComponent,
	DynamicDocumentModalComponent,
	CalculateBenchmarkFormComponent,
	DynamicDocumentModalComponent,
	ApplicationDocumentsComponent,
	OnSiteCandidateSignatureComponent,
	MoveToUnsuccessfulModalComponent,
	SharedButtonsComponent,
	SharedFilterActionsComponent,
	ProcessLogStageInfoComponent,
	InterviewProcessLogComponent,
	OfferProcessLogComponent,
	ChecklistProcessLogComponent,
	ChecklistItemProcessLogComponent,
	ProfileApprovalProcessLogComponent,
	BulkFeedbackFileUploadCheckModalComponent,
	ChecklistItemApproversModalComponent,
];
@NgModule({
	declarations: [
		...declarations,
		AssessmentActionFormComponent,
		AssessmentResultComponent,
		AssessmentDetailsComponent,
		EvaluationApproversComponent,
		InterviewListHistoryModalComponent,
		InterviewDetailsComponent,
		EvaluationResultsModalComponent,
		EvaluationApproversModalComponent,
		InterviewSlotDetailsWithActionComponent,
		InterviewActionBehalfOfCandidateComponent,
		ApplicationDocumentsModalComponent,
		ApplicationDocumentsListComponent,
		SharedOfferActionItemComponent,
		InterviewerAvailabilityModalComponent,
		AssessmentProcessLogComponent,
		AssessmentHistoryModalComponent,
		InterviewersCalendarViewModalComponent,
		InterviewSuggestedDatesComponent,
		RescheduleInterviewRequestModalComponent,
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
		FullCalendarModule,
		InviewsModule,
	],
	exports: [declarations],
	providers: [DatePipe],
})
export class TalentAcquisitionModule {}
