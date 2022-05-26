import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SortingCriteriaComponent } from './sorting-criteria/sorting-criteria.component';
import { ListGuard } from './guards/list.guard';

const routes: Routes = [{ path: '', component: SortingCriteriaComponent, canActivate: [ListGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class SortingCriteriaRoutingModule {}
