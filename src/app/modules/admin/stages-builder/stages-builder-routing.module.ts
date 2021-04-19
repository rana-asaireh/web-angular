import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';

const routes: Routes = [{ path: '', component: StagesBuilderListComponent, canActivate: [ListGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StagesBuilderRoutingModule {}
