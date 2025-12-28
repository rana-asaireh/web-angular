import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SortingCriteriaComponent } from './sorting-criteria/sorting-criteria.component';
import { ListGuard } from './guards/list.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', component: SortingCriteriaComponent, canActivate: [ListGuard, NewVersionNavigationGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class SortingCriteriaRoutingModule {}
