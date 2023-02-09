import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ViewGuard } from './guards/view.guard';
import { JobExtraInputFieldGroupComponent } from './components/job-extra-input-field-group/job-extra-input-field-group.component';

const routes: Routes = [{ path: '', component: JobExtraInputFieldGroupComponent, canActivate: [ViewGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExtraFieldsBuilderRoutingModule {}
