import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { EditGuard } from './guards/edit.guard';
import { StageFormComponent } from './stage-form/stage-form.component';
import { StagesBuilderListComponent } from './stages-builder-list/stages-builder-list.component';

const routes: Routes = [
	{ path: '', component: StagesBuilderListComponent, canActivate: [EditGuard] },
	{ path: 'create', component: StageFormComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: StageFormComponent, canActivate: [EditGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StagesBuilderRoutingModule {}
