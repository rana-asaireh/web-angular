import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { ProfileSubmitModalComponent } from './components/profile-v2/profile-submit-modal/profile-submit-modal.component';
import { ProfileSchemaBuilderComponent } from '@v2/profile-v2/components/profile-v2/profile-schema-builder/profile-schema-builder.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '@shared/shared.module';
import { JobSeekerModule } from '../../job-seeker/job-seeker.module';
import { ProfileGeneralInfoComponent } from './components/profile-v2/profile-general-info/profile-general-info.component';
import { UserTagComponent } from './components/profile-v2/user-tag/user-tag.component';
import { ApplicantActionsModule } from '@v2/applicant-v2/applicant-actions/applicant-actions.module';
import { LocalizedDatePipe } from '@shared/pipes/localized-date.pipe';
import { GeneralInfoModalComponent } from './components/profile-v2/profile-general-info/general-info-modal/general-info-modal.component';
import { InternalDatabaseSectionComponent } from './components/profile-v2/internal-database-section/internal-database-section.component';
import { InternalDatabaseItemComponent } from './components/profile-v2/internal-database-section/internal-database-item/internal-database-item.component';
import { SkillsLanguagesFormModalComponent } from './components/profile-v2/skills-languages-form/skills-languages-form-modal/skills-languages-form-modal.component';
import { SkillsLanguagesFormComponent } from './components/profile-v2/skills-languages-form/skills-languages-form.component';
import { SkillsLanguagesFormItemComponent } from './components/profile-v2/skills-languages-form/skills-languages-form-item/skills-languages-form-item.component';
import { SocialMediaFormComponent } from './social-media-form/social-media-form.component';
import { SkillsFormComponent } from './components/profile-v2/skills-languages-form/skills-form/skills-form.component';
import { ProfileMiniCardComponent } from './components/profile-v2/profile-mini-card/profile-mini-card.component';
import { ProfileGeneralInfoCardComponent } from './components/profile-v2/profile-general-info-card/profile-general-info-card.component';
import { ProfileSchemaBuilderSingularComponent } from './components/profile-v2/profile-schema-builder/profile-schema-builder-singular/profile-schema-builder-singular.component';
import { ProfileSchemaBuilderMultipleBadgedValuesComponent } from './components/profile-v2/profile-schema-builder/profile-schema-builder-multiple-badged-values/profile-schema-builder-multiple-badged-values.component';
import { ProfileSchemaBuilderCustomViewHeaderComponent } from './components/profile-v2/profile-schema-builder/profile-schema-builder-custom-view-header/profile-schema-builder-custom-view-header.component';
import { InternalDataHubModule } from '../internal-data-hub/internal-data-hub.module';
import { CvConfirmationModalComponent } from './components/profile-v2/cv-confirmation-modal/cv-confirmation-modal.component';
const declarations = [
	ProfileV2Component,
	ProfileSubmitModalComponent,
	ProfileSchemaBuilderComponent,
	ProfileGeneralInfoComponent,
	UserTagComponent,
	GeneralInfoModalComponent,
	InternalDatabaseSectionComponent,
	InternalDatabaseItemComponent,
	SkillsLanguagesFormModalComponent,
	SkillsLanguagesFormComponent,
	SkillsLanguagesFormItemComponent,
	SocialMediaFormComponent,
	SkillsFormComponent,
	ProfileMiniCardComponent,
	ProfileGeneralInfoCardComponent,
];

@NgModule({
	declarations: [
		...declarations,
		ProfileSchemaBuilderSingularComponent,
		ProfileSchemaBuilderMultipleBadgedValuesComponent,
		ProfileSchemaBuilderCustomViewHeaderComponent,
		CvConfirmationModalComponent,
	],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		SharedModule,
		NgbModule,
		TranslateModule,
		NgbTooltipModule,
		JobSeekerModule,
		ApplicantActionsModule,
		InternalDataHubModule,
	],
	exports: [...declarations],
	providers: [LocalizedDatePipe],
})
export class ProfileV2Module {}
