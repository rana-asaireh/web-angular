import { ApplicationPageComponent } from './application-page/application-page.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { StagesComponent } from './stages/stages.component';

const routes: Routes = [
	{ path: '', component: StagesComponent },
	{ path: 'application', component: ApplicationPageComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
