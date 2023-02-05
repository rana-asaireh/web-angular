import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileV2Component } from '@v2/profile-v2/components/profile-v2/profile-v2.component';
import { ProfileInfoModalComponent } from '@v2/profile-v2/components/profile-v2/profile-info-modal/profile-info-modal.component';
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

const declarations = [
	ProfileV2Component,
	ProfileInfoModalComponent,
	ProfileSchemaBuilderComponent,
	ProfileGeneralInfoComponent,
	UserTagComponent,
];

@NgModule({
	declarations: [...declarations, GeneralInfoModalComponent],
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
	],
	exports: [...declarations],
	providers: [LocalizedDatePipe],
})
export class ProfileV2Module {}
