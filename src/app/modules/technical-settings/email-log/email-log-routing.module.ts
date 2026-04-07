import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmailLogComponent } from './components/email-log/email-log.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: EmailLogComponent,
		canActivate: [NewVersionNavigationGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EmailLogRoutingModule {}
