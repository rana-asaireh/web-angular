import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ViewGuard } from './guards/view.guard';
import { ExportableFieldsComponent } from './exportable-fields-component/exportable-fields.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: ':type', component: ExportableFieldsComponent, canActivate: [ViewGuard, NewVersionNavigationGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobExportableFieldsRoutingModule {}
