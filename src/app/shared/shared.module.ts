import { CommonModule, DecimalPipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
	NgbActiveModal,
	NgbAlert,
	NgbDatepickerModule,
	NgbModule,
	NgbAccordionModule,
	NgbNavModule,
	NgbCollapseModule,
} from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from './scripts/ng-select/ng-select.module';
import { TranslateModule } from '@ngx-translate/core';
import { FilePickerModule } from 'ngx-awesome-uploader';
import { DndModule } from 'ngx-drag-drop';
import { AlertComponent } from './components/alert/alert.component';
import { ArrowStepperComponent } from './components/arrow-stepper/arrow-stepper.component';
import { FooterComponent } from './components/footer/footer.component';
import {
	CheckboxComponent,
	CounterComponent,
	DatepickerComponent,
	TimePickerComponent,
	DropdownComponent,
	FileUploadComponent,
	FormInputComponent,
	RadioComponent,
	TextareaComponent,
	TextBoxComponent,
	DropdownStandaloneComponent,
} from './components/form-inputs';
import { PhoneInputComponent } from './components/form-inputs/components/phone-input';
import { MainNavMenuChildComponent } from './components/hyr-ui/components/main-nav-menu/main-nav-menu-child/main-nav-menu-child.component';
import { LettersSelectorComponent } from './components/letters-selector/letters-selector.component';
import { ListCardComponent } from './components/list-card/list-card.component';
import { LogoComponent } from './components/logo/logo.component';
import { ModalComponent } from './components/modal/modal.component';
import { SharedFiltersComponent } from './components/shared-filters/shared-filters.component';
import { SpinnerComponent } from './components/spinners/spinner/spinner.component';
import { ToastsContainerComponent } from './components/hyr-ui/components/toast/toast.component';
import { UserCardComponent } from './components/user-card/user-card.component';
import { FullNamePipe } from './pipes/full-name.pipe';
import { BoxCardComponent } from './components/box-card/box-card.component';
import { EditorComponent } from './components/editor/editor.component';
import { ColoredArrowStepperComponent } from './components/colored-arrow-stepper/colored-arrow-stepper.component';
import { WizardNumberComponent } from './components/wizard-number/wizard-number.component';
import { DegreeLevelComponent } from './components/degree-level/degree-level.component';
import { AgePipe } from './pipes/age.pipe';
import { PeriodPipe } from './pipes/period.pipe';
import { RatingComponent } from './components/rating/rating.component';
import { SliderRangeComponent } from './components/slider-range/slider-range.component';
import { ReverseArrayPipe } from './pipes/reverse-array.pipe';
import { NoResultsFoundComponent } from './components/no-results-found/no-results-found.component';
import { SocialButtonsComponent } from './components/social-buttons/social-buttons.component';
import { TrailingZerosPipe } from './pipes/trailing-zeros.pipe';
import { ReasonInputModalComponent } from './components/reason-input-modal/reason-input-modal.component';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';
import { InputBuilderFormComponent } from './components/input-builder/input-builder-form/input-builder-form.component';
import { InputBuilderModalComponent } from './components/input-builder/input-builder-modal/input-builder-modal.component';
import { DynamicInputPainterComponent } from './components/input-builder/dynamic-input-painter/dynamic-input-painter.component';
import { TreeViewComponent } from './components/tree-view/tree-view.component';
import { TreeViewChildComponent } from './components/tree-view/tree-view-child/tree-view-child.component';
import { LanguageSelectorComponent } from './components/language-selector/language-selector.component';
import { DropdownValuesRendererComponent } from './components/dropdown-values-renderer/dropdown-values-renderer.component';
import { MapComponent } from './components/map/map.component';
import { LocalizedDatePipe } from './pipes/localized-date.pipe';
import { StickySideBareDirective } from './components/sticky-side-bar/sticky-side-bar.directive';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { BackComponent } from '@shared/components/back/back.component';
import { InputDependencyComponent } from '@shared/components/input-builder/input-builder-form/input-dependency/input-dependency.component';
import { InputDependencyFormComponent } from './components/input-builder/input-builder-form/input-dependency/input-dependency-form/input-dependency-form.component';
import { SocialButtonsContentComponent } from './components/social-buttons/social-buttons-container/social-buttons-content.component';
import { DateRangeComponent } from './components/left-side-filter/date-range/date-range.component';
import { JobPostPrettyStatusComponent } from './components/job-post-pretty-status/job-post-pretty-status.component';
import { RemixIconsListComponent } from './components/remix-icons-list/remix-icons-list.component';
import { ExportableFieldCardComponent } from './components/exportable-fields/exportable-field-card/exportable-field-card.component';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import { SelectionBarComponent } from './components/selection-bar/selection-bar.component';
import { AngularSignaturePadModule } from '@almothafar/angular-signature-pad';
import { AcceptOfferModalComponent } from '@shared/components/accept-offer-modal/accept-offer-modal.component';
import { SignaturePadComponent } from '@shared/components/signature-pad/signature-pad.component';
import { SignatureModalComponent } from './components/signature-modal/signature-modal.component';
import { OrgStructeSelectionModalComponent } from './components/orgstructe-selection/orgstructe-selection-modal.component';
import { JoinArrayPipe } from './pipes/join-array.pipe';
import { MarkingCriteriaFormComponent } from '@shared/components/survey-components/marking-criteria-form/marking-criteria-form.component';
import { CriteriaFormComponent } from '@shared/components/survey-components/criteria-form/criteria-form.component';
import { EvaluationRecommendationComponent } from '@shared/components/survey-components/evaluation-recommendation/evaluation-recommendation.component';
import { SelectCategoryComponent } from '@shared/components/survey-components/select-category/select-category.component';
import { FormTopSectionComponent } from '@shared/components/survey-components/form-top-section/form-top-section.component';
import { AddCategoryFormComponent } from '@shared/components/survey-components/select-category/add-category-form/add-category-form.component';
import { InterviewActionDetailsComponent } from '@shared/components/interview-action-details/interview-action-details.component';
import { JobInterviewStageComponent } from '@shared/components/interviews/job-interview-stage/job-interview-stage.component';
import { ModalWrapperComponent } from './components/hyr-ui/components/modal-wrapper/modal-wrapper.component';
import { ButtonComponent } from '@shared/components/hyr-ui/components/button';
import { PrimaryCardWrapperComponent } from './components/hyr-ui/components/primary-card-wrapper/primary-card-wrapper.component';
import { PaginationComponent } from './components/hyr-ui/components/pagination/pagination.component';
import { PrimarySpinnerComponent } from './components/hyr-ui/components/primary-spinner/primary-spinner.component';
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component';
import { OffcanvasWrapperComponent } from './components/hyr-ui/components/offcanvas-wrapper/offcanvas-wrapper.component';
import { MainNavMenuComponent } from './components/hyr-ui/components/main-nav-menu/main-nav-menu.component';
import { JobActionsComponent } from '@v2/jobs-v2/job-actions/job-actions.component';
import { ExpiryDateModalComponent } from './components/expiry-date-modal/expiry-date-modal.component';
import { secondaryStepperComponent } from './components/hyr-ui/components/secondary-stepper/secondary-stepper.component';
import { ActionsSheetModalComponent } from './components/hyr-ui/components/actions-sheet-modal/actions-sheet-modal.component';
import { SearchInputComponent } from '@v2/search/components/search-input/search-input.component';
import { PageHeaderWrapperComponent } from './components/hyr-ui/components/page-header-wrapper/page-header-wrapper.component';
import { ConvertScorePipe } from './pipes/convert-score.pipe';
import { CountdownTimerComponent } from './components/hyr-ui/components/countdown-timer/countdown-timer.component';
import { NameContainerComponent } from './components/hyr-ui/components/name-container/name-container.component';
import { FadeCardWrapperComponent } from './components/hyr-ui/components/fade-card-wrapper/fade-card-wrapper.component';
import { UpdateJoiningDateComponent } from './components/update-joining-date/update-joining-date.component';
import { InfoCardComponent } from './components/info-card/info-card.component';
import { DashboardModalComponent } from '@v2/dashboard-v2/components/shared-analytics/dashboard-modal/dashboard-modal.component';
import { UpdateDeleteRestoreComponent } from './components/hyr-ui/components/update-delete-restore/update-delete-restore.component';
import { CopyComponent } from './components/hyr-ui/components/copy/copy.component';
import { RegistrationFormSectionFormComponent } from '@modules/job-seeker/registration-form/components/registration-form-section-form/registration-form-section-form.component';
import { HelpPanelComponent } from './components/help-panel/help-panel.component';
import { SubscriptionExpiryComponent } from './components/subscription-expiry/subscription-expiry.component';
import { FocusRemoverDirective } from './directives/focus-remover.directive';
import { ChipsTagsListModalComponent } from './components/hyr-ui/components/chips-tags-list-modal/chips-tags-list-modal.component';
import { AgencyCandidateModalComponent } from '@modules/agency/agency-candidate-modal/agency-candidate-modal.component';
import { AgencyCandidatesListItemComponent } from '@modules/agency/agency-candidates-list/agency-candidates-list-item/agency-candidates-list-item.component';
import { AgencyCandidatesComponent } from '@modules/agency/agency-candidates/agency-candidates.component';
import { AgencySharedButtonsComponent } from '@modules/agency/agency-shared-buttons/agency-shared-buttons.component';
import { AgencyCandidatesFilterComponent } from '@modules/agency/agency-candidates-filter/agency-candidates-filter.component';
import { AgencyApplicantInfoComponent } from '@modules/agency/agency-applications-list/agency-applications-list-item/agency-applicant-info/agency-applicant-info.component';
import { LanguagesTabsComponent } from './components/languages-tabs/languages-tabs.component';
import { FilesViewerComponent } from './components/files-viewer/files-viewer.component';
import { NgxDocViewerModule } from 'ngx-doc-viewer';
import { SignatureFormComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/offer-action-form/signature-form/signature-form.component';
import { MultiFactorAuthenticationEmailModalComponent } from './components/multi-factor-authentication-email-modal/multi-factor-authentication-email-modal.component';
import { TextTimerComponent } from './components/text-timer/text-timer.component';
import { ScrollableContainerWrapperComponent } from './components/hyr-ui/components/scrollable-container-wrapper/scrollable-container-wrapper.component';
import { FlatCardWrapperComponent } from './components/hyr-ui/components/flat-card-wrapper/flat-card-wrapper.component';
import { FolderShapedButtonComponent } from './components/folder-shaped-button/folder-shaped-button.component';
import { IconCardComponent } from './components/icon-card/icon-card.component';
import { ProfileImageComponent } from '@v2/profile-v2/components/profile-v2/profile-image/profile-image.component';
import { InterviewDateTimePopUpComponent } from './components/interviews/interview-slot-details/interview-date-time-pop-up/interview-date-time-pop-up.component';
import { DateComponent } from './components/date/date.component';
import { ReloadModalComponent } from './components/reload-modal/reload-modal.component';
import { HtmlPreviewComponent } from './components/html-preview/html-preview.component';
import { DashboardExportComponent } from '@v2/dashboard-v2/components/shared-analytics/dashboard-export/dashboard-export.component';
import { SocialMediaButtonsComponent } from './components/hyr-ui/components/social-media-buttons/social-media-buttons.component';
import { WildSliderComponent } from './components/form-inputs/components/wild-slider/wild-slider.component';
import { StepperComponent } from './components/hyr-ui/components/stepper/stepper.component';
import { MapModalComponent } from './components/map/map-modal/map-modal.component';
import { BreadCrumbsComponent } from './components/hyr-ui/components/bread-crumbs/bread-crumbs.component';
import { ScrollLazyLoadingComponent } from './components/hyr-ui/components/scroll-lazy-loading-wrapper/scroll-lazy-loading-wrapper.component';
import { LazyLoadingTemplateComponent } from './components/hyr-ui/components/lazy-loading-template/lazy-loading-template.component';
import { ObserveVisibilityDirective } from './directives/observe-visibility.directive';
import { JobRenderActionComponent } from '@v2/jobs-v2/job-render-action/job-render-action.component';
import { PluralTranslatePipe } from './pipes/plural-translate.pipe';
import { InterviewTypesWithIconComponent } from './components/interviews/interview-types-with-icon/interview-types-with-icon.component';
import { ImageComponent } from './components/hyr-ui/components/image/image.component';
import { NoDataAvailableComponent } from './components/hyr-ui/components/no-data-available/no-data-available.component';
import { FiltersV2Component } from './components/hyr-ui/components/filters-v2/filters-v2.component';
import { SearchSchemaBuilderComponent } from './components/hyr-ui/components/search-schema-builder/search-schema-builder.component';
import { PictureModalComponent } from './components/picture-modal/picture-modal.component';
import { JobPostNumberComponent } from './components/hyr-ui/components/job-post-number/job-post-number.component';
import { loaderSpinnerComponent } from './components/spinners/loader-spinner/loader-spinner.component';
import { CapitalizeFirstLetterPipe } from './pipes/capitalize-first-letter.pipe';
import { SelectSuggestedDatesComponent } from './components/hyr-ui/components/select-suggested-dates/select-suggested-dates.component';
import { ExportableTableComponent } from './components/hyr-ui/components/exportable-table/exportable-table.component';
import { QuestionnairesComponent } from './components/hyr-ui/components/questionnaires/questionnaires.component';
import { viewToolTipPipe } from './pipes/veiw-tooltips.pipe';
import { JobPostLanguagesKnownFormComponent } from '@modules/admin/man-power-plan/job-posts-list/job-submit/job-post-languages-known-form/job-post-languages-known-form.component';
import { DynamicInputSchemaFillAnswerPipe } from './pipes/dynamic-Input-schema-fill-answer.pipe';
import { getFieldTranslationPipe } from './pipes/get-field-translation.pipe';
import { RemainingTimePipe } from './pipes/remaining-time.pipe';
import { ApprovalStatusComponent } from './components/hyr-ui/components/approval-status/approval-status.component';
import { UsersDelegationsOptionsListComponent } from '@v2/delegation/components/users-delegations-options-list/users-delegations-options-list.component';
import { RequiredFieldIndicatorComponent } from './components/hyr-ui/components/required-field-indicator/required-field-indicator.component';
import { ProcessStatusIndicatorComponent } from './components/hyr-ui/components/process-status-indicator/process-status-indicator.component';
import { InputColorComponent } from '@modules/admin/settings/theme/input-color/input-color.component';
import { ExportableFieldsComponent } from './components/exportable-fields/exportable-fields.component';
import { ExportFieldsCheckboxComponent } from './components/exportable-fields-checkbox/exportable-fields-checkbox.component';
import { ExportApplicationsFieldsComponent } from './components/export-applications-fields/export-applications-fields.component';
import { ScoreComponent } from '@shared/components/hyr-ui/components/score/score.component';
import { InterviewDetailsComponent } from '@modules/admin/talent-acquisition/application-page/application-sub-stages/application-hiring-process/interview-action-form/interview-details/interview-details.component';
import { PhoneNumberComponent } from './components/hyr-ui/components/phone-number/phone-number.component';
import { TextComponent } from '@shared/components/hyr-ui/components/text/text.component';
import { TableComponent } from './components/table/table.component';
import { UserFullNameComponent } from './components/hyr-ui/components/user-full-name/user-full-name.component';
import { ApproversNamesComponent } from './components/approvers-names/approvers-names.component';
import { RegistrationFormNameComponent } from './components/registration-form-name/registration-form-name.component';
import { DecodeHtmlEntitiesPipe } from './pipes/decode-html-entities/decode-html-entities.pipe';
import { OnHoldStatusComponent } from './components/on-hold-status/on-hold-status.component';
import { OrgStructureDetailsComponent } from '@shared/components/org-structure-details/org-structure-details.component';
import { ApplicationPaymentStatusComponent } from './components/application-payment-status/application-payment-status.component';
import { AdminFullNamePipe } from './pipes/admin-full-name';
import { FileUrlPipe } from './services/cache/file-url.pipe';
import { IconsModule } from '../tabler-icons.module';
import { OAuthModule } from 'angular-oauth2-oidc';

const components = [
	RegistrationFormNameComponent,
	DecodeHtmlEntitiesPipe,
	TableComponent,
	LazyLoadingTemplateComponent,
	ScrollLazyLoadingComponent,
	secondaryStepperComponent,
	PrimarySpinnerComponent,
	PrimaryCardWrapperComponent,
	ModalWrapperComponent,
	PaginationComponent,
	InterviewActionDetailsComponent,
	TextBoxComponent,
	DropdownComponent,
	DropdownStandaloneComponent,
	RadioComponent,
	CheckboxComponent,
	TextareaComponent,
	DatepickerComponent,
	AdminFullNamePipe,
	TimePickerComponent,
	ButtonComponent,
	ToastsContainerComponent,
	FormInputComponent,
	JobInterviewStageComponent,
	InterviewDetailsComponent,
	InterviewTypesWithIconComponent,
	LogoComponent,
	ModalComponent,
	AlertComponent,
	SpinnerComponent,
	UserCardComponent,
	FooterComponent,
	FullNamePipe,
	FileUploadComponent,
	CounterComponent,
	MainNavMenuChildComponent,
	SharedFiltersComponent,
	PhoneInputComponent,
	ListCardComponent,
	ExportableFieldCardComponent,
	LettersSelectorComponent,
	ToastsContainerComponent,
	ArrowStepperComponent,
	BoxCardComponent,
	EditorComponent,
	AgePipe,
	viewToolTipPipe,
	PeriodPipe,
	ColoredArrowStepperComponent,
	WizardNumberComponent,
	DegreeLevelComponent,
	RatingComponent,
	SliderRangeComponent,
	ReverseArrayPipe,
	NoResultsFoundComponent,
	SocialButtonsComponent,
	TrailingZerosPipe,
	ReasonInputModalComponent,
	MapComponent,
	InputBuilderModalComponent,
	InputBuilderFormComponent,
	DynamicInputPainterComponent,
	TreeViewComponent,
	TreeViewChildComponent,
	LanguageSelectorComponent,
	DropdownValuesRendererComponent,
	MapComponent,
	SafeHtmlPipe,
	LocalizedDatePipe,
	StickySideBareDirective,
	SkeletonLoaderComponent,
	SocialButtonsContentComponent,
	DateRangeComponent,
	JobPostPrettyStatusComponent,
	BackComponent,
	InputDependencyComponent,
	InputDependencyFormComponent,
	RemixIconsListComponent,
	SelectionBarComponent,
	AcceptOfferModalComponent,
	SignaturePadComponent,
	OrgStructeSelectionModalComponent,
	JoinArrayPipe,
	MarkingCriteriaFormComponent,
	CriteriaFormComponent,
	EvaluationRecommendationComponent,
	SelectCategoryComponent,
	FormTopSectionComponent,
	NotificationPanelComponent,
	AddCategoryFormComponent,
	OffcanvasWrapperComponent,
	MainNavMenuComponent,
	JobActionsComponent,
	ExpiryDateModalComponent,
	ActionsSheetModalComponent,
	SearchInputComponent,
	PageHeaderWrapperComponent,
	ConvertScorePipe,
	InfoCardComponent,
	DashboardModalComponent,
	DashboardExportComponent,
	UpdateJoiningDateComponent,
	CountdownTimerComponent,
	NameContainerComponent,
	FadeCardWrapperComponent,
	UpdateDeleteRestoreComponent,
	CopyComponent,
	UpdateDeleteRestoreComponent,
	RegistrationFormSectionFormComponent,
	FocusRemoverDirective,
	ChipsTagsListModalComponent,
	AgencyCandidatesComponent,
	AgencyCandidatesListItemComponent,
	AgencySharedButtonsComponent,
	AgencyCandidateModalComponent,
	AgencyCandidatesFilterComponent,
	ProfileImageComponent,
	AgencyApplicantInfoComponent,
	HelpPanelComponent,
	SubscriptionExpiryComponent,
	LanguagesTabsComponent,
	SignatureFormComponent,
	FilesViewerComponent,
	HelpPanelComponent,
	FilesViewerComponent,
	MultiFactorAuthenticationEmailModalComponent,
	TextTimerComponent,
	ScrollableContainerWrapperComponent,
	FlatCardWrapperComponent,
	FolderShapedButtonComponent,
	IconCardComponent,
	DateComponent,
	ReloadModalComponent,
	HtmlPreviewComponent,
	SocialMediaButtonsComponent,
	WildSliderComponent,
	StepperComponent,
	BreadCrumbsComponent,
	ObserveVisibilityDirective,
	JobRenderActionComponent,
	InterviewDateTimePopUpComponent,
	PluralTranslatePipe,
	RemainingTimePipe,
	MapModalComponent,
	ImageComponent,
	NoDataAvailableComponent,
	FiltersV2Component,
	SearchSchemaBuilderComponent,
	PluralTranslatePipe,
	PictureModalComponent,
	JobPostNumberComponent,
	loaderSpinnerComponent,
	SelectSuggestedDatesComponent,
	ExportableTableComponent,
	CapitalizeFirstLetterPipe,
	QuestionnairesComponent,
	JobPostLanguagesKnownFormComponent,
	DynamicInputSchemaFillAnswerPipe,
	getFieldTranslationPipe,
	ApprovalStatusComponent,
	UsersDelegationsOptionsListComponent,
	RequiredFieldIndicatorComponent,
	ProcessStatusIndicatorComponent,
	InputColorComponent,
	ExportFieldsCheckboxComponent,
	ExportableFieldsComponent,
	ExportApplicationsFieldsComponent,
	ScoreComponent,
	PhoneNumberComponent,
	TextComponent,
	SignatureModalComponent,
	UserFullNameComponent,
	OnHoldStatusComponent,
	OrgStructureDetailsComponent,
	FileUrlPipe,
	ApplicationPaymentStatusComponent,
];

@NgModule({
	declarations: [components, ApproversNamesComponent],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		NgbDatepickerModule,
		NgbAccordionModule,
		NgSelectModule,
		TranslateModule,
		NgbModule,
		FilePickerModule,
		RouterModule,
		DndModule,
		EditorModule,
		NgbNavModule,
		NgbCollapseModule,
		AngularSignaturePadModule,
		NgxDocViewerModule,
		IconsModule,
		OAuthModule.forRoot(),
	],
	providers: [
		NgbActiveModal,
		NgbAlert,
		FullNamePipe,
		ReverseArrayPipe,
		AdminFullNamePipe,
		JoinArrayPipe,
		ConvertScorePipe,
		getFieldTranslationPipe,
		DecimalPipe,
		FileUrlPipe,
		LocalizedDatePipe,
		SafeHtmlPipe,
		{ provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' },
	],
	exports: [...components, TranslateModule, SafeHtmlPipe, NgxDocViewerModule],
})
export class SharedModule {}
