import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HiringProgramListComponent } from './components/hiring-program-list/hiring-program-list.component';
import { HiringProgramFormComponent } from './components/hiring-program-form/hiring-program-form.component';

const routes: Routes = [
	{ path: 'create', component: HiringProgramFormComponent },
	{ path: 'update/:id', component: HiringProgramFormComponent },
	{ path: '', component: HiringProgramListComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class HiringProgramRoutingModule {}
