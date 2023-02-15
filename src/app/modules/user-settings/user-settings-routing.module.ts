import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ChangeProfilePictureComponent } from './change-profile-picture/change-profile-picture.component';
import { ChangeSecuritySettingsComponent } from './change-security-settings/change-security-settings.component';
import { IntegrationSettingsComponent } from './integration-settings/integration-settings.component';
import { UserSettingsComponent } from './user-settings.component';

const routes: Routes = [
	{
		path: '',
		component: UserSettingsComponent,
		children: [
			{ path: 'change-password', component: ChangePasswordComponent },
			{ path: 'change-profile-picture', component: ChangeProfilePictureComponent },
			{ path: 'change-security-settings', component: ChangeSecuritySettingsComponent },
			{ path: 'integration-settings', canActivate: [IsAdminGuard], component: IntegrationSettingsComponent },
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class SettingsRoutingModule {}
