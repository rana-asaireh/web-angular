import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';
import { PublicJobsListComponent } from './public-jobs-list/public-jobs-list.component';

const routes: Routes = [
	{ path: 'landing-page', component: LandingPageWrapperComponent },
	{ path: '', component: PublicJobsListComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PublicPagesRoutingModule {}
