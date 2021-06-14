import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LandingPageWrapperComponent } from './landing-page-wrapper/landing-page-wrapper.component';

const routes: Routes = [{ path: '', component: LandingPageWrapperComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class LandingPageRoutingModule {}
