import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ChangeProfilePictureComponent } from './change-profile-picture/change-profile-picture.component';
import { ChangeSecuritySettingsComponent } from './change-security-settings/change-security-settings.component';
import { UserSettingsComponent } from './user-settings.component';

const routes: Routes = [
	{
		path: '',
		component: UserSettingsComponent,
		children: [
			{ path: 'change-password', component: ChangePasswordComponent },
			{ path: 'change-profile-picture', component: ChangeProfilePictureComponent },
			{ path: 'change-security-settings', component: ChangeSecuritySettingsComponent },
		],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class SettingsRoutingModule {}
