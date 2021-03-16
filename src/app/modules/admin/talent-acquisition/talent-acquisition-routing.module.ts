import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { StagesComponent } from './stages/stages.component';

const routes: Routes = [{ path: ':jobId', component: StagesComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class TalentAcquisitionRoutingModule {}
