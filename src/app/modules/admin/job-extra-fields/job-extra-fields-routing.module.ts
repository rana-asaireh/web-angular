import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ViewGuard } from './guards/view.guard';
import { SubmitJobExtraFieldsGroupFormComponent } from './submit-job-extra-fields-group-form/submit-job-extra-fields-group-form.component';

const routes: Routes = [{ path: '', component: SubmitJobExtraFieldsGroupFormComponent, canActivate: [ViewGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExtraFieldsBuilderRoutingModule {}
