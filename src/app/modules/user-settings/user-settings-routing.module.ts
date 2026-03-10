import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ChangeProfilePictureComponent } from './change-profile-picture/change-profile-picture.component';
import { ChangeSecuritySettingsComponent } from './change-security-settings/change-security-settings.component';
import { IntegrationSettingsComponent } from './integration-settings/integration-settings.component';
import { UserSettingsComponent } from './user-settings.component';
import { UpdateEmployerProfileComponent } from './update-employer-profile/update-profile.component';
import { IsEmployerGuard } from 'src/app/app-guards/is-employer-guard/is-employer-guard.guard';
import { JobseekerPrivacySettingsComponent } from './jobseeker-privacy-settings/jobseeker-privacy-settings.component';
import { IsJobSeekerGuard } from '../job-seeker/guards/is-job-seeker.guard';
import { LoginActivityListComponent } from './login-activity/login-activity-list.component';
import { IsLoginAndSignupSectionVisibilityEnabledGuard } from '@modules/user-settings/guards/is-login-and-signup-section-visibility-enabled.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: UserSettingsComponent,
		children: [
			{
				path: 'change-password',
				component: ChangePasswordComponent,
				canActivate: [NewVersionNavigationGuard, IsLoginAndSignupSectionVisibilityEnabledGuard],
			},
			{
				path: 'change-profile-picture',
				component: ChangeProfilePictureComponent,
				canActivate: [NewVersionNavigationGuard],
			},
			{
				path: 'change-security-settings',
				component: ChangeSecuritySettingsComponent,
				canActivate: [NewVersionNavigationGuard],
			},
			{
				path: 'change-privacy-settings',
				component: JobseekerPrivacySettingsComponent,
				canActivate: [IsJobSeekerGuard, NewVersionNavigationGuard],
			},
			{
				path: 'integration-settings',
				component: IntegrationSettingsComponent,
				canActivate: [IsAdminGuard, NewVersionNavigationGuard],
			},
			{
				path: 'update-employer-profile',
				component: UpdateEmployerProfileComponent,
				canActivate: [IsEmployerGuard, NewVersionNavigationGuard],
			},
			{
				path: 'login-activity',
				component: LoginActivityListComponent,
				canActivate: [NewVersionNavigationGuard],
			},
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class SettingsRoutingModule {}
