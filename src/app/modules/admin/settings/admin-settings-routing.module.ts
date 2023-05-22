import { ThemeComponent } from './theme/theme.component';
import { AccessGuard } from './theme/guards/access.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { IsEmployerGuard } from 'src/app/app-guards/is-employer-guard/is-employer-guard.guard';

const routes: Routes = [{ path: 'theme', component: ThemeComponent, canActivate: [AccessGuard, !IsEmployerGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminSettingsRoutingModule {}
