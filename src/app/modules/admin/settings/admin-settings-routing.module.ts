import { ThemeComponent } from './theme/theme.component';
import { AccessGuard } from './theme/guards/access.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsNotEmployerSystemGuard } from '../guards/is-not-employer-system.guard';

const routes: Routes = [
	{ path: 'theme', component: ThemeComponent, canActivate: [AccessGuard, IsNotEmployerSystemGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminSettingsRoutingModule {}
