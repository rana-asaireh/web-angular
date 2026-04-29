import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TemplatesContainerComponent } from './templates-container/templates-container.component';
import { ListGuard } from './guards/list.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', component: TemplatesContainerComponent, canActivate: [ListGuard, NewVersionNavigationGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AlertTemplatesRoutingModule {}
