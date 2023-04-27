import { ThemeComponent } from './theme/theme.component';
import { AccessGuard } from './theme/guards/access.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsNotEmployerGuard } from '../guards/is-not-employer.guard';

const routes: Routes = [{ path: 'theme', component: ThemeComponent, canActivate: [AccessGuard, IsNotEmployerGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminSettingsRoutingModule {}
