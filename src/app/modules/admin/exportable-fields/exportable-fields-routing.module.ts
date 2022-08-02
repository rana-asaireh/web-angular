import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { ViewGuard } from './guards/view.guard';
import { ExportableFieldsComponent } from './exportable-fields-component/exportable-fields.component';

const routes: Routes = [
	{ path: ':type', component: ExportableFieldsComponent, canActivate: [ViewGuard, UpdateGuard, CreateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExportableFieldsRoutingModule {}
