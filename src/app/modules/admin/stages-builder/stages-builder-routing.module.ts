import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EditGuard } from './guards/edit.guard';
import { ListGuard } from './guards/list.guard';
import { StageFormComponent } from './stage-form/stage-form.component';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';

const routes: Routes = [
	{ path: '', component: StagesBuilderListComponent, canActivate: [ListGuard] },
	{ path: 'create', component: StageFormComponent, canActivate: [EditGuard] },
	{ path: 'update/:id', component: StageFormComponent, canActivate: [EditGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StagesBuilderRoutingModule {}
