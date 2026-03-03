import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HiringProgramListComponent } from './components/hiring-program-list/hiring-program-list.component';
import { HiringProgramFormComponent } from './components/hiring-program-form/hiring-program-form.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { HiringProgramGuard } from './guards/hiring-program.guard';

const routes: Routes = [
	{ path: 'create', component: HiringProgramFormComponent, canActivate: [HiringProgramGuard] },
	{ path: 'update/:id', component: HiringProgramFormComponent, canActivate: [HiringProgramGuard] },
	{ path: '', component: HiringProgramListComponent, canActivate: [HiringProgramGuard, NewVersionNavigationGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class HiringProgramRoutingModule {}
