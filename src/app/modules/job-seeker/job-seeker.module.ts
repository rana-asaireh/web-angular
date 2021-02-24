import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../../shared/shared.module';
import { JobSeekerRoutingModule } from './job-seeker-routing.module';
import { CompleteRegistrationFormComponent } from './complete-registration-form/complete-registration-form.component';
import { LanguagesFormComponent } from './complete-registration-form/complete-registration-components/languages-form/languages-form.component';
import { SkillsFormComponent } from './complete-registration-form/complete-registration-components/skills-form/skills-form.component';
import { WorkExperiencesFormComponent } from './complete-registration-form/complete-registration-components/work-experiences-form/work-experiences-form.component';
import { EducationsFormComponent } from './complete-registration-form/complete-registration-components/educations-form/educations-form.component';
import { ProfileComponent } from './profile/profile.component';
import { ProfileComponentsComponent } from './profile/profile-components/profile-components.component';
import { GeneralInformationComponent } from './profile/profile-components/general-information/general-information.component';
import { SummaryComponent } from './profile/profile-components/summary/summary.component';
import { VideoProfileComponent } from './profile/profile-components/video-profile/video-profile.component';
import { SkillsComponent } from './profile/profile-components/skills/skills.component';
import { SkillItemComponent } from './profile/profile-components/skills/skill-item/skill-item.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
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

@NgModule({
	declarations: [
		CompleteRegistrationFormComponent,
		LanguagesFormComponent,
		SkillsFormComponent,
		WorkExperiencesFormComponent,
		EducationsFormComponent,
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
	],
	imports: [CommonModule, JobSeekerRoutingModule, SharedModule, NgbModule],
})
export class JobSeekerModule {}
