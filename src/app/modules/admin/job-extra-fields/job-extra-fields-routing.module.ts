import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ViewGuard } from './guards/view.guard';
import { JobExtraInputFieldListComponent } from './components/job-extra-input-field-list/job-extra-input-field-list.component';

const routes: Routes = [{ path: '', component: JobExtraInputFieldListComponent, canActivate: [ViewGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExtraFieldsBuilderRoutingModule {}
