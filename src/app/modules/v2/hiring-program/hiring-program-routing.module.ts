import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HiringProgramComponent } from './components/hiring-program/hiring-program.component';
import { HiringProgramListComponent } from './components/hiring-program-list/hiring-program-list.component';

const routes: Routes = [
	{ path: 'create', component: HiringProgramComponent },
	{ path: 'update/:id', component: HiringProgramComponent },
	{ path: '', component: HiringProgramListComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class HiringProgramRoutingModule {}
