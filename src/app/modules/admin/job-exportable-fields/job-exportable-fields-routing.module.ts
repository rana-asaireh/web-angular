import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { ViewGuard } from './guards/view.guard';
import { JobExportableFieldsComponent } from './job-exportable-fields-component/job-exportable-fields.component';

const routes: Routes = [
	{ path: '', component: JobExportableFieldsComponent, canActivate: [ViewGuard, UpdateGuard, CreateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExportableFieldsRoutingModule {}
