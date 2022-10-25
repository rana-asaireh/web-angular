import { AgePipe } from '@shared/pipes/age.pipe';
import { CustomFieldValuePipe } from './profile/pipe/custom-field-value.pipe';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { JobSeekerRoutingModule } from './job-seeker-routing.module';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { ProfileComponent } from './profile/profile.component';
import { ProfileComponentsComponent } from './profile/profile-components/profile-components.component';
import { GeneralInformationComponent } from './profile/profile-components/general-information/general-information.component';
import { SummaryComponent } from './profile/profile-components/summary/summary.component';
import { VideoProfileComponent } from './profile/profile-components/video-profile/video-profile.component';
import { SkillsComponent } from './profile/profile-components/skills/skills.component';
import { SkillItemComponent } from './profile/profile-components/skills/skill-item/skill-item.component';
import { ProfessionalInformationComponent } from './profile/profile-components/professional-information/professional-information.component';
import { PersonalInformationComponent } from './profile/profile-components/personal-information/personal-information.component';
import { WorkExperienceComponent } from './profile/profile-components/work-experience/work-experience.component';
import { WorkExperienceItemComponent } from './profile/profile-components/work-experience/work-experience-item/work-experience-item.component';
import { EducationComponent } from './profile/profile-components/education/education.component';
import { EducationItemComponent } from './profile/profile-components/education/education-item/education-item.component';
import { CertificatesComponent } from './profile/profile-components/certificates/certificates.component';
import { CertificatesItemComponent } from './profile/profile-components/certificates/certificates-item/certificates-item.component';
import { TagsComponent } from './profile/profile-components/tags/tags.component';
import { TagsItemComponent } from './profile/profile-components/tags/tags-item/tags-item.component';
import { ProfileBaseComponent } from './profile/profile-components/profile-base/profile-base.component';
import { LanguagesFormComponent } from './complete-registration-form/profile-forms-components/languages-form/languages-form.component';
import { SkillsFormComponent } from './complete-registration-form/profile-forms-components/skills-form/skills-form.component';
import { WorkExperiencesFormComponent } from './complete-registration-form/profile-forms-components/work-experiences-form/work-experiences-form.component';
import { EducationsFormComponent } from './complete-registration-form/profile-forms-components/educations-form/educations-form.component';
import { EducationFormDatesComponent } from './complete-registration-form/profile-forms-components/educations-form/education-form-dates/education-form-dates.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SingleProfileFieldComponent } from './complete-registration-form/profile-forms-components/personal-information-form/single-profile-field/single-profile-field.component';
import { ProfessionalExperienceFormComponent } from './complete-registration-form/profile-forms-components/professional-experience-form/professional-experience-form.component';
import { DrivingLicenseFormComponent } from './complete-registration-form/profile-forms-components/driving-license-form/driving-license-form.component';
import { PreviousEmployeeFormComponent } from './complete-registration-form/profile-forms-components/previous-employee-form/previous-employee-form.component';
import { PersonalInformationFormComponent } from './complete-registration-form/profile-forms-components/personal-information-form/personal-information-form.component';
import { HighestEducationFormComponent } from './complete-registration-form/profile-forms-components/highest-education-form/highest-education-form.component';
import { VisualInformationFormComponent } from './complete-registration-form/profile-forms-components/visual-information-form/visual-information-form.component';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { FieldsFilterPipe } from './profile/pipe/fields-filter.pipe';
import { FieldParserPipe } from './profile/pipe/field-parser.pipe';
import { SkillsModalComponent } from './profile/profile-components/skills/skills-modal/skills-modal.component';
import { EducationModalComponent } from './profile/profile-components/education/education-modal/education-modal.component';
import { WorkExperienceModalComponent } from './profile/profile-components/work-experience/work-experience-modal/work-experience-modal.component';
import { ProfessionalInformationModalComponent } from './profile/profile-components/professional-information/professional-information-modal/professional-information-modal.component';
import { ProfessionalInformationFormComponent } from './profile/profile-components/professional-information/professional-information-form/professional-information-form.component';
import { PersonalInformationModalComponent } from './profile/profile-components/personal-information/personal-information-modal/personal-information-modal.component';
import { ProfilePersonalInformationFormComponent } from './profile/profile-components/personal-information/profile-personal-information-form/profile-personal-information-form.component';
import { GeneralInformationModalComponent } from './profile/profile-components/general-information/general-information-modal/general-information-modal.component';
import { GeneralInformationFormComponent } from './profile/profile-components/general-information/general-information-form/general-information-form.component';
import { TagsModalComponent } from './profile/profile-components/tags/tags-modal/tags-modal.component';
import { TagsFormComponent } from './profile/profile-components/tags/tags-form/tags-form.component';
import { CertificatesModalComponent } from './profile/profile-components/certificates/certificates-modal/certificates-modal.component';
import { CertificatesFormComponent } from './profile/profile-components/certificates/certificates-form/certificates-form.component';
import { PreviewLinkComponent } from './profile/profile-components/certificates/preview-link/preview-link.component';
import { SocialMediaFormComponent } from './profile/profile-components/general-information/social-media-form/social-media-form.component';
import { TagsContentComponent } from './profile/profile-components/tags/tags-content/tags-content.component';
import { WorkExperienceDateFormComponent } from './complete-registration-form/profile-forms-components/work-experiences-form/work-experience-date-form/work-experience-date-form.component';
import { EmptyProfileSectionComponent } from './profile/profile-components/empty-profile-section/empty-profile-section.component';
import { UploadCvFormComponent } from './complete-registration-form/profile-forms-components/upload-cv-form/upload-cv-form.component';
import { EducationFormComponent } from './complete-registration-form/profile-forms-components/educations-form/education-form/education-form.component';
import { RegistrationFormsListComponent } from './registration-form/components/registration-forms-list/registration-forms-list.component';
import { RegistrationFormsListContainerComponent } from './registration-form/components/registration-forms-list-container/registration-forms-list-container.component';
import { RegistrationFormComponent } from './registration-form/registration-form.component';
import { FormBuilderModule } from '../technical-settings/form-builder/form-builder.module';
import { InternalDatabasePersonalInformationFormComponent } from './profile/profile-components/personal-information/profile-personal-information-form/internal-database-personal-information-form/internal-database-personal-information-form.component';
import { InternalDatabaseWorkExperienceFormComponent } from './complete-registration-form/profile-forms-components/work-experiences-form/internal-database-work-experience-form/internal-database-work-experience-form.component';
import { RegistrationFormSectionFormComponent } from './registration-form/components/registration-form-section-form/registration-form-section-form.component';
import { ProfileCustomFieldsComponent } from './profile/profile-components/profile-custom-fields/profile-custom-fields.component';
import { EditCustomProfileSectionModalComponent } from './profile/profile-components/profile-custom-fields/edit-custom-profile-section-modal/edit-custom-profile-section-modal.component';
import { ExtendedFieldsItemsComponent } from './profile/profile-components/extended-fields-items/extended-fields-items.component';
import { RegistrationMultiFieldOptionComponent } from './registration-form/components/registration-multi-field-option/registration-multi-field-option.component';

const components = [
	CompleteRegistrationFormComponent,
	LanguagesFormComponent,
	SkillsFormComponent,
	WorkExperiencesFormComponent,
	EducationsFormComponent,
	EducationFormDatesComponent,
	SingleProfileFieldComponent,
	ProfessionalExperienceFormComponent,
	DrivingLicenseFormComponent,
	PreviousEmployeeFormComponent,
	PersonalInformationFormComponent,
	HighestEducationFormComponent,
	VisualInformationFormComponent,
	ProfileComponent,
	ProfileComponentsComponent,
	GeneralInformationComponent,
	SummaryComponent,
	VideoProfileComponent,
	SkillsComponent,
	SkillItemComponent,
	ProfessionalInformationComponent,
	PersonalInformationComponent,
	WorkExperienceComponent,
	WorkExperienceItemComponent,
	EducationComponent,
	EducationItemComponent,
	CertificatesComponent,
	CertificatesItemComponent,
	TagsComponent,
	TagsItemComponent,
	ProfileBaseComponent,
	FieldsFilterPipe,
	FieldParserPipe,
	SkillsModalComponent,
	EducationModalComponent,
	WorkExperienceModalComponent,
	ProfessionalInformationModalComponent,
	ProfessionalInformationFormComponent,
	PersonalInformationModalComponent,
	ProfilePersonalInformationFormComponent,
	GeneralInformationModalComponent,
	GeneralInformationFormComponent,
	TagsModalComponent,
	TagsFormComponent,
	CertificatesModalComponent,
	CertificatesFormComponent,
	PreviewLinkComponent,
	SocialMediaFormComponent,
	TagsContentComponent,
	WorkExperienceDateFormComponent,
	EmptyProfileSectionComponent,
	UploadCvFormComponent,
	EducationFormComponent,
	RegistrationFormsListComponent,
	RegistrationFormsListContainerComponent,
	InternalDatabasePersonalInformationFormComponent,
	InternalDatabaseWorkExperienceFormComponent,
	RegistrationFormComponent,
	RegistrationFormSectionFormComponent,
	ProfileCustomFieldsComponent,
	EditCustomProfileSectionModalComponent,
	CustomFieldValuePipe,
];
@NgModule({
	declarations: [components, ExtendedFieldsItemsComponent, RegistrationMultiFieldOptionComponent],
	imports: [
		CommonModule,
		JobSeekerRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbNavModule,
		NgbModule,
		FormBuilderModule,
	],
	providers: [AgePipe, CustomFieldValuePipe],
	exports: [components],
})
export class JobSeekerModule {}
